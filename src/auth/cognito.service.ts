import {
    CognitoIdentityProviderClient,
    AdminInitiateAuthCommand,
    AdminGetUserCommand,
    AdminCreateUserCommand, AdminSetUserPasswordCommand, AdminDeleteUserCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import {createHmac} from 'crypto';
import {env} from '../config/env';
import {ConflictError, PasswordChangeRequiredError, UnauthorizedError} from '../utils/errors';
import {AdminRespondToAuthChallengeCommand} from '@aws-sdk/client-cognito-identity-provider'
import {User} from "../user/user.model";


const cognitoClient = new CognitoIdentityProviderClient({
    region: env.cognito.region,
});

export interface CognitoLoginResult {
    accessToken: string;
    idToken: string;
    refreshToken: string;
    expiresIn: number;
}

export class CognitoService {
    /**
     * Authenticate user with Cognito
     */
    static async authenticateUser(
        email: string,
        password: string,
    ): Promise<CognitoLoginResult> {
        try {
            const authParameters: Record<string, string> = {
                USERNAME: email,
                PASSWORD: password,
            };

            const secretHash = this.generateSecretHash(email);
            if (secretHash) {
                authParameters.SECRET_HASH = secretHash;
            }

            const command = new AdminInitiateAuthCommand({
                UserPoolId: env.cognito.userPoolId,
                ClientId: env.cognito.clientId,
                AuthFlow: 'ADMIN_USER_PASSWORD_AUTH',
                AuthParameters: authParameters,
            });

            const response = await cognitoClient.send(command);


            if (response?.ChallengeName && response.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
                throw new PasswordChangeRequiredError(
                    'User must change password on first login',
                    'PASSWORD_CHANGE_REQUIRED',
                    response.Session,
                    response.ChallengeParameters
                );
            }

            if (!response.AuthenticationResult) {
                throw new UnauthorizedError('Authentication failed');
            }

            return {
                accessToken: response.AuthenticationResult.AccessToken!,
                idToken: response.AuthenticationResult.IdToken!,
                refreshToken: response.AuthenticationResult.RefreshToken!,
                expiresIn: response.AuthenticationResult.ExpiresIn!,
            };
        } catch (error: any) {
            console.log(error)
            if (error.name === 'NotAuthorizedException') {
                throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
            }
            if (error.name === 'UserNotFoundException') {
                throw new UnauthorizedError('Invalid email or password', 'USER_NOT_FOUND');
            }
            throw error;
        }
    }

    /**
     * Refresh Cognito tokens
     */
    static async refreshToken(refreshToken: string, username: string): Promise<CognitoLoginResult> {
        try {
            const authParameters: Record<string, string> = {
                REFRESH_TOKEN: refreshToken,
            };

            const secretHash = this.generateSecretHash(username);
            if (secretHash) {
                authParameters.SECRET_HASH = secretHash;
                authParameters.USERNAME = username;
            }

            const command = new AdminInitiateAuthCommand({
                UserPoolId: env.cognito.userPoolId,
                ClientId: env.cognito.clientId,
                AuthFlow: 'REFRESH_TOKEN_AUTH',
                AuthParameters: authParameters,
            });


            const response = await cognitoClient.send(command);


            if (!response.AuthenticationResult) {
                throw new UnauthorizedError('Token refresh failed');
            }

            return {
                accessToken: response.AuthenticationResult.AccessToken!,
                idToken: response.AuthenticationResult.IdToken!,
                refreshToken: refreshToken,
                expiresIn: response.AuthenticationResult.ExpiresIn!,
            };
        } catch (error: any) {
            console.log(error)
            if (error.name === 'NotAuthorizedException') {

                throw new UnauthorizedError('Invalid refresh token', 'TOKEN_INVALID');
            }
            throw error;
        }
    }


    /**
     * Complete NEW_PASSWORD_REQUIRED challenge
     */
    static async completeNewPasswordChallenge(
        email: string,
        newPassword: string,
        session: string
    ): Promise<CognitoLoginResult> {
        try {


            const challengeResponses: Record<string, string> = {
                USERNAME: email,
                NEW_PASSWORD: newPassword,
            };

            const secretHash = this.generateSecretHash(email);
            if (secretHash) {
                challengeResponses.SECRET_HASH = secretHash;
            }

            const command = new AdminRespondToAuthChallengeCommand({
                UserPoolId: env.cognito.userPoolId,
                ClientId: env.cognito.clientId,
                ChallengeName: 'NEW_PASSWORD_REQUIRED',
                ChallengeResponses: challengeResponses,
                Session: session,
            });

            const response = await cognitoClient.send(command);

            if (!response.AuthenticationResult) {
                throw new UnauthorizedError('Password change failed');
            }

            const user = await User.findOne({
                email
            })
            if (user) {
                user.status = 'active'
                await user.save()
            }

            return {
                accessToken: response.AuthenticationResult.AccessToken!,
                idToken: response.AuthenticationResult.IdToken!,
                refreshToken: response.AuthenticationResult.RefreshToken!,
                expiresIn: response.AuthenticationResult.ExpiresIn!,
            };
        } catch (error: any) {
            if (error.name === 'InvalidPasswordException') {
                throw new UnauthorizedError('Password does not meet requirements', 'INVALID_PASSWORD');
            }
            if (error.name === 'NotAuthorizedException') {
                throw new UnauthorizedError('Session expired or invalid', 'SESSION_INVALID');
            }
            throw error;
        }
    }

    /**
     * Get user info from Cognito by username
     */
    static async getCognitoUser(username: string) {
        try {
            const command = new AdminGetUserCommand({
                UserPoolId: env.cognito.userPoolId,
                Username: username,
            });

            const response = await cognitoClient.send(command);
            return response;
        } catch (error: any) {
            if (error.name === 'UserNotFoundException') {
                throw new UnauthorizedError('User not found');
            }
            throw error;
        }
    }

    /**
     * Admin Create User - Sends temporary password email
     * User must change password on first sign-in
     */

    static async adminCreateUser(email: string) {
        try {


            const createCommand = new AdminCreateUserCommand({
                UserPoolId: env.cognito.userPoolId,
                Username: email,

                DesiredDeliveryMediums: ['EMAIL'],
                UserAttributes: [
                    {Name: 'email', Value: email},
                    {Name: 'email_verified', Value: 'true'}
                ]
            });
            const createResponse = await cognitoClient.send(createCommand);


            return createResponse;
        } catch (error: any) {
            if (error.name === 'UsernameExistsException') {
                throw new ConflictError('User already exists in Cognito');
            }
            throw error;
        }
    }

    /**
     * Admin Delete User

     */

    static async adminDeleteUser(username: string) {
        try {


            const createCommand = new AdminDeleteUserCommand({
                UserPoolId: env.cognito.userPoolId,
                Username: username,
            });
            const createResponse = await cognitoClient.send(createCommand);


            return createResponse;
        } catch (error: any) {
            if (error.name === 'UsernameExistsException') {
                throw new ConflictError('User already exists in Cognito');
            }
            throw error;
        }
    }

    private static generateSecretHash(username: string) {
        if (!env.cognito.clientSecret) {
            return undefined;
        }

        return createHmac('sha256', env.cognito.clientSecret)
            .update(`${username}${env.cognito.clientId}`)
            .digest('base64');
    }
}


import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { env } from '../config/env';
import { UnauthorizedError } from './errors';


const accessTokenVerifier = CognitoJwtVerifier.create({
  userPoolId: env.cognito.userPoolId,
  tokenUse: 'access',
  clientId: env.cognito.clientId,
});


const idTokenVerifier = CognitoJwtVerifier.create({
  userPoolId: env.cognito.userPoolId,
  tokenUse: 'id',
  clientId: env.cognito.clientId,
});

export interface CognitoTokenPayload {
  sub: string;
  email?: string;
  'cognito:groups'?: string[];
  'cognito:username': string;
  token_use: 'access' | 'id';
  auth_time: number;
  exp: number;
  iat: number;
}

/**
 * Verify Cognito access token
 */
export async function verifyCognitoAccessToken(
  token: string,
): Promise<CognitoTokenPayload> {
  try {
    const payload = await accessTokenVerifier.verify(token);
    return payload as unknown as CognitoTokenPayload;
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired access token');
  }
}

/**
 * Verify Cognito ID token
 */
export async function verifyCognitoIdToken(
  token: string,
): Promise<CognitoTokenPayload> {
  try {
    const payload = await idTokenVerifier.verify(token);
    return payload as CognitoTokenPayload;
  } catch (error) {
    throw new UnauthorizedError('Invalid or expired ID token');
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(
  authHeader: string | undefined,
): string {
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Invalid authorization header format');
  }
  return authHeader.substring(7);
}
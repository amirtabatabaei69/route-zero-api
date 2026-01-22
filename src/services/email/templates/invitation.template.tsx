import * as React from 'react';

import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Tailwind,
    Text,
    Hr,
} from '@react-email/components';

interface InvitationEmailProps {
    invitedEmail: string;
    invitedByName: string;
    invitedByEmail: string;
    organizationName: string;
    inviteLink: string;
}

const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

export const InvitationEmail = ({
                                    invitedEmail,
                                    invitedByName,
                                    invitedByEmail,
                                    organizationName,
                                    inviteLink,
                                }: InvitationEmailProps) => {
    const previewText = `Join ${organizationName} on AgencyOS`;

    return (
        <Html>
            <Head/>
            <Tailwind>
                <Body className="mx-auto my-auto bg-white px-2 font-sans">
                    <Preview>{previewText}</Preview>
                    <Container className="mx-auto my-10 max-w-[465px] rounded border border-gray-200 p-5">
                        <Section className="mt-8">
                            <Img
                                src={`${baseUrl}/logo-nobg.png`}
                                width="120"
                                height="40"
                                alt="AgencyOS Logo"
                                className="mx-auto my-0"
                            />
                        </Section>

                        <Heading className="mx-0 my-8 p-0 text-center text-2xl font-normal text-black">
                            Join <strong>{organizationName}</strong> on <strong>AgencyOS</strong>
                        </Heading>

                        <Text className="text-sm text-black leading-6">
                            Hello,
                        </Text>

                        <Text className="text-sm text-black leading-6">
                            <strong>{invitedByName}</strong> (
                            <Link
                                href={`mailto:${invitedByEmail}`}
                                className="text-blue-600 no-underline"
                            >
                                {invitedByEmail}
                            </Link>
                            ) has invited you to join <strong>{organizationName}</strong> on{' '}
                            <strong>AgencyOS</strong>.
                        </Text>

                        <Section className="my-8 text-center">
                            <Button
                                className="rounded bg-black px-5 py-3 text-center text-xs font-semibold text-white no-underline"
                                href={inviteLink}
                            >
                                Accept Invitation
                            </Button>
                        </Section>

                        <Text className="text-sm text-black leading-6">
                            or copy and paste this URL into your browser:{' '}
                            <Link href={inviteLink} className="text-blue-600 no-underline">
                                {inviteLink}
                            </Link>
                        </Text>

                        <Hr className="mx-0 my-6 w-full border border-gray-200"/>

                        <Text className="text-gray-600 text-xs leading-6">
                            This invitation was sent to{' '}
                            <span className="text-black">{invitedEmail}</span>. If you were not
                            expecting this invitation, you can safely ignore this email.
                        </Text>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
};

export default InvitationEmail;
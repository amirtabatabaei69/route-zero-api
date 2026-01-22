import {Resend} from "resend";
import {env} from "../../config/env";


const resend = new Resend(env.resendApiKey);


export const sendEmail = async (to: string[], subject: string, html: string) => {
    const {data, error} = await resend.emails.send({
        from: env.emailFrom,
        to,
        subject,
        html
    });

    if (error) {
        throw new Error(`Email send failed: ${error.message}`);
    }

    return data
}
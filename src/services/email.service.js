const nodemailer = require('nodemailer');
const { google } = require('googleapis');
require('dotenv').config();

const requiredEnv = [
    'EMAIL_USER',
    'CLIENT_ID',
    'CLIENT_SECRET',
    'REFRESH_TOKEN'
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(`Missing environment variable: ${key}`);
    }
}

const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    'https://developers.google.com/oauthplayground'
);

oauth2Client.setCredentials({
    refresh_token: process.env.REFRESH_TOKEN
});

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,

    auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN
    }
});

const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log('Gmail SMTP connection successful!');
        return true;
    } catch (error) {
        console.error('Gmail SMTP connection failed:', error.message);
        return false;
    }
};

const sendEmail = async (to, subject, text, html) => {
    try {
        const accessToken = await oauth2Client.getAccessToken();

        if (!accessToken.token) {
            throw new Error('Unable to generate Gmail access token');
        }

        const info = await transporter.sendMail({
            from: `"Backend Ledger" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
            auth: {
                type: 'OAuth2',
                user: process.env.EMAIL_USER,
                accessToken: accessToken.token
            }
        });

        console.log('Email successfully sent:', info.messageId);

        return {
            success: true,
            messageId: info.messageId
        };

    } catch (error) {
        console.error('Email sending failed:', error.message);
        console.error('SMTP response:', error.response);

        throw error;
    }
};

const sendRegistrationEmail = async (userEmail, name) => {
    const subject = 'Welcome to Backend Ledger';

    const text = `
Hello ${name},

Thank you for registering at Backend Ledger.

We are excited to have you on board!

Best regards,
Backend Ledger Team
`;

    const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; color: #333;">

        <h2>Welcome to Backend Ledger!</h2>

        <p>Hello ${name},</p>

        <p>
            Thank you for registering at Backend Ledger.
            We are excited to have you on board!
        </p>

        <p>Best regards,<br>Backend Ledger Team</p>

    </body>
    </html>
    `;

    return await sendEmail(userEmail, subject, text, html);
    
};

async function sendTransactionEmail(userEmail, name, amount, toAccount) {
    const subject = 'Transaction Successful!';
    const text = `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} was successful.`;
    const html = `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} was successful.</p>`;

    await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
    const subject = 'Transaction Failed';
    const text = `Hello ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed.`;
    const html = `<p>Hello ${name},</p><p>We regret to inform you that your transaction of $${amount} to account ${toAccount} has failed.</p>`;

    await sendEmail(userEmail, subject, text, html);
}
module.exports = {
    transporter,
    verifyEmailConnection,
    sendEmail,
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail
};
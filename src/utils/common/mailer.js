const nodemailer = require('nodemailer');
const { Logger } = require('../../config');

let cachedTransporter = null;
let isEthereal = false;

async function getTransporter() {
    if (cachedTransporter) {
        return cachedTransporter;
    }

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        cachedTransporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
        isEthereal = false;
        return cachedTransporter;
    }

    const testAccount = await nodemailer.createTestAccount();
    cachedTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });
    isEthereal = true;
    Logger.info(`Ethereal test email ready (${testAccount.user})`);
    return cachedTransporter;
}

async function sendOtpEmail({ to, fullName, otp, expiresInMinutes = 10 }) {
    const transporter = await getTransporter();
    const from = process.env.SMTP_FROM || '"Real Estate Platform" <no-reply@realestate.local>';

    const info = await transporter.sendMail({
        from,
        to,
        subject: 'Verify your email address - OTP Code',
        text: `Hi ${fullName},\n\nYour verification OTP is ${otp}. It expires in ${expiresInMinutes} minutes.\n`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
                <h2>Verify Your Email</h2>
                <p>Hi ${fullName},</p>
                <p>Use the following One-Time Password (OTP) to verify your account:</p>
                <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #5b46f6;">${otp}</p>
                <p>This code is valid for <strong>${expiresInMinutes} minutes</strong>.</p>
            </div>
        `,
    });

    if (isEthereal) {
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            Logger.info(`Ethereal OTP preview URL for ${to}: ${previewUrl}`);
        }
    }

    return info;
}

module.exports = {
    getTransporter,
    sendOtpEmail,
};

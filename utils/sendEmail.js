const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, html }) => {
    try {
        // Only attempt to construct nodemailer transporter if SMTP user and host are specified
        const useRealSMTP = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

        if (useRealSMTP) {
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });

            const mailOptions = {
                from: process.env.EMAIL_FROM || '"Pen & Page" <noreply@school.com>',
                to,
                subject,
                html
            };

            const info = await transporter.sendMail(mailOptions);
            console.log(`[SMTP EMAIL SENT] Message ID: ${info.messageId}`);
            return info;
        } else {
            throw new Error("SMTP credentials not configured in environment variables.");
        }
    } catch (error) {
        // Log to console as fallback for development/testing
        console.log("\n==================================================");
        console.log(`✉️  [MOCK EMAIL LOGGER]`);
        console.log(`To:      ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`--------------------------------------------------`);
        // Basic HTML to plaintext strip for clean terminal display
        const text = html
            .replace(/<style([\s\S]*?)<\/style>/gi, '')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/p>/gi, '\n\n')
            .replace(/<[^>]+>/g, '')
            .trim();
        console.log(text);
        console.log("==================================================\n");
        return { messageId: "mock-message-id", mock: true };
    }
};

module.exports = sendEmail;

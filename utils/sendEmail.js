const nodemailer = require("nodemailer");

const sendEtherealEmail = async ({ to, subject, html }) => {
    // Generate test SMTP service account from ethereal.email
    const testAccount = await nodemailer.createTestAccount();

    const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    });

    const mailOptions = {
        from: '"Pen & Page (Test)" <noreply@school.com>',
        to,
        subject,
        html
    };

    const info = await transporter.sendMail(mailOptions);
    const testUrl = nodemailer.getTestMessageUrl(info);
    
    console.log("\n==================================================");
    console.log(`✉️  [ETHEREAL TEST EMAIL SENT]`);
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Link:    ${testUrl}`);
    console.log("==================================================\n");
    
    return { ...info, testUrl };
};

const sendEmail = async ({ to, subject, html }) => {
    try {
        const useRealSMTP = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

        if (useRealSMTP) {
            console.log(`[SMTP EMAIL] Attempting delivery using SMTP host: ${process.env.SMTP_HOST}`);
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT) || 587,
                secure: process.env.SMTP_PORT === "465",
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
            console.log(`[SMTP EMAIL SENT SUCCESS] Message ID: ${info.messageId}`);
            return info;
        } else {
            console.log("[SMTP EMAIL] No SMTP credentials configured. Falling back to Ethereal Mail...");
            return await sendEtherealEmail({ to, subject, html });
        }
    } catch (error) {
        console.error(`[SMTP EMAIL ERROR] Delivery failed: ${error.message}. Trying Ethereal fallback...`);
        try {
            return await sendEtherealEmail({ to, subject, html });
        } catch (etherealError) {
            console.error(`[ETHEREAL EMAIL ERROR] Fallback failed: ${etherealError.message}`);
            // Log to console as final fallback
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
    }
};

module.exports = sendEmail;


import nodemailer from "nodemailer";

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("Email configuration missing. Check EMAIL_USER and EMAIL_PASS in .env");
}

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendReminderEmail = async (to, subject, message) => {
    try {
        const info = await transporter.sendMail({
            from: `"TrackIT" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html: message
        });

        console.log("Reminder email sent:", info.messageId);
        return info;

    } catch (error) {
        console.error("Email sending failed:", error);
        throw error;
    }
};

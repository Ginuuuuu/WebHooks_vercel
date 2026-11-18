
import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/webhook/email", async (req, res) => {
    try {
        const payload = req.body;

        if (payload?.event !== "message.received" || !payload?.data) {
        return res.status(400).json({
            success: false,
            message: "Invalid email event"
        });
        }

        const email = payload.data;
        const message = `
    📩 **New Email Received!**

    📧 **From:** ${email.from || "Unknown"}
    📬 **To:** ${email.to?.join(", ") || "Unknown"}
    📌 **Subject:** ${email.subject || "No Subject"}
    📝 **Message:** ${email.plainBody || "No message content"}
    📅 **Date:** ${email.date || "Unknown"}

    📎 **Attachments:** ${email.attachments?.length || 0}
    `;

        await axios.post(process.env.DISCORD_WEBHOOK_URL, {
        content: message.slice(0, 2000),
        allowed_mentions: { parse: [] }
        });

        return res.status(200).json({
        success: true,
        message: "Email forwarded to Discord"
        });

    } catch (error) {
        console.error("Webhook Error:", {
        status: error.response?.status,
        message: error.message
        });

        return res.status(500).json({
        success: false,
        message: "Failed to forward email"
        });
    }
});

export default router;

import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/webhook/email", async (req, res) => {
    try {
        const email = req.body;

        console.log("Hostinger Payload:", email);

        const message = `
    New Email Received!

    From: ${email.from || "Unknown"}
    Subject: ${email.subject || "No Subject"}
    Message: ${email.text || "No message content"}
    `;

        await axios.post(process.env.DISCORD_WEBHOOK_URL, {
        content: message
        });

        res.status(200).json({
        success: true,
        message: "Email forwarded to Discord"
        });

    } catch (error) {
        console.error("Discord Error:", {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        res.status(500).json({
            success: false,
            message: "Failed to forward email"
        });
    }
});

export default router;
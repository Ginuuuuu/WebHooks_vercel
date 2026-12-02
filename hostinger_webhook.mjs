
import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/webhook/email", async (req, res) => {
    console.log("\n========== HOSTINGER WEBHOOK ==========");

    try {
        // Check incoming request
        console.log("Request received!");
        console.log("Content-Type:", req.headers["content-type"]);
        console.log("Authorization present:", !!req.headers.authorization);
        console.log("Payload:", JSON.stringify(req.body, null, 2));

        // Authentication
        const secret = process.env.HOSTINGER_WEBHOOK_SECRET;

        if (!secret) {
            console.error("Missing HOSTINGER_WEBHOOK_SECRET");
            return res.status(500).json({
                success: false,
                message: "Webhook secret missing"
            });
        }

        if (req.headers.authorization !== `Bearer ${secret}`) {
            console.error("Authentication failed");

            return res.status(401).json({
                success: false,
                message: "Invalid authentication"
            });
        }

        // Validate event
        const payload = req.body;

        if (payload?.event !== "message.received") {
            console.error("Unexpected event:", payload?.event);

            return res.status(400).json({
                success: false,
                message: "Unexpected event"
            });
        }

        const email = payload.message;

        if (!email) {
            console.error("Message object missing");

            return res.status(400).json({
                success: false,
                message: "Message object missing"
            });
        }

        // Format email
        const recipients = Array.isArray(email.to)
            ? email.to.join(", ")
            : email.to || "Unknown";

        const message = `
**New Email Received!**

**From:** ${email.from || "Unknown"}
**To:** ${recipients}
**Subject:** ${email.subject || "No Subject"}
**Message:** ${email.plainBody || email.textBody || "No message content"}
**Date:** ${email.date || payload.timestamp || "Unknown"}
        `;

        // Check Discord configuration
        if (!process.env.DISCORD_WEBHOOK_URL) {
            throw new Error("DISCORD_WEBHOOK_URL missing");
        }

        // Send to Discord
        const discordResponse = await axios.post(
            process.env.DISCORD_WEBHOOK_URL,
            {
                content: message.slice(0, 1900),
                allowed_mentions: { parse: [] }
            },
            { timeout: 10000 }
        );

        console.log("Discord response:", discordResponse.status);
        console.log("Webhook completed successfully!");

        return res.status(200).json({
            success: true,
            message: "Email forwarded to Discord"
        });

    } catch (error) {
        console.error("WEBHOOK ERROR:", {
            status: error.response?.status,
            response: error.response?.data,
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed"
        });
    }
});

export default router;


import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/webhook/email", async (req, res) => {
    try {
        // 1. Verify Hostinger webhook authentication
        const secret = process.env.HOSTINGER_WEBHOOK_SECRET;

        if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
            console.error("Webhook authentication failed");

            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // 2. Read incoming webhook payload
        const payload = req.body;

        console.log("Received Hostinger event:", payload?.event);

        // 3. Validate email event
        if (payload?.event !== "message.received" || !payload?.message) {
            return res.status(400).json({
                success: false,
                message: "Invalid email event"
            });
        }

        // 4. Extract email information
        const email = payload.message;

        const recipients = Array.isArray(email.to)
            ? email.to.join(", ")
            : email.to || "Unknown";

        const body =
            email.plainBody ||
            email.textBody ||
            email.body ||
            "No message content";

        // 5. Format Discord notification
        const message = `
📩 **New Email Received!**

📧 **From:** ${email.from || "Unknown"}
📬 **To:** ${recipients}
📌 **Subject:** ${email.subject || "No Subject"}
📝 **Message:** ${body}
📅 **Date:** ${email.date || payload.timestamp || "Unknown"}
📎 **Attachments:** ${email.attachments?.length || 0}
        `;

        // 6. Forward email notification to Discord
        await axios.post(
            process.env.DISCORD_WEBHOOK_URL,
            {
                content: message.slice(0, 1900),
                allowed_mentions: {
                    parse: []
                }
            },
            {
                timeout: 10000
            }
        );

        console.log("Email successfully forwarded to Discord");

        // 7. Return success response
        return res.status(200).json({
            success: true,
            message: "Email forwarded to Discord"
        });

    } catch (error) {
        console.error("Webhook Error:", {
            status: error.response?.status,
            response: error.response?.data,
            message: error.message
        });

        return res.status(500).json({
            success: false,
            message: "Failed to forward email"
        });
    }
});

export default router;

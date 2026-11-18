
import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

app.post("/webhook/email", async (req, res) => {
  try {
    const email = req.body;

    await axios.post(process.env.DISCORD_WEBHOOK_URL, {
      content: `New Email Received!

From: ${email.from}
Subject: ${email.subject}
Message: ${email.text}`
    });

    res.status(200).json({
      success: true
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false
    });
  }
});

export default app;
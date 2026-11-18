import express from "express";
import hostinger from "./hostinger_webhook.mjs";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const port = process.env.PORT;

app.use(express.json());

app.use(hostinger);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
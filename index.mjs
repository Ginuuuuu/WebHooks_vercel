import express from "express"
import hostinger from "./hostinger_webhook.mjs"
import dotenv from "dotenv";

const app = express();

dotenv.config();

const port = process.env.PORT;

app.use(hostinger);


app.listen({port}, () => {
  console.log(`Server running on port ${port}`);
});
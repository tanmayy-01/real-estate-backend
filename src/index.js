const express = require("express");
const apiroutes = require("./routes");
const serverConfig = require("./config/server-config");
// const { createClient } = require("redis");
const { default: nodemailer } = require("nodemailer");

const app = express();
app.use(express.json());

// const redisClient = createClient({ url: process.env.REDIS_URL });
// redisClient.on("error", (err) => console.error("Redis Error:", err));

app.use("/api", apiroutes);

async function startServer() {
  try {
    // await redisClient.connect();
    // console.log("Connected to Redis Cloud");

    // Automatically generate a temporary Ethereal test account on startup
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log(`Ethereal test email ready (${testAccount.user})`);

    app.listen(serverConfig.PORT, () => {
      console.log(
        `Successfully started the server on port : ${serverConfig.PORT}`,
      );
      // Logger.info("Successfully started the server");
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

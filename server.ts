import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import twilio from "twilio";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy-initialized Twilio client config
let twilioClient: any = null;

function getTwilioClient(): { client: any; fromNumber: string } {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error("MISSING_TWILIO_CONFIG");
  }

  if (!twilioClient) {
    twilioClient = twilio(accountSid, authToken);
  }

  return { client: twilioClient, fromNumber };
}

// REST API for SMS alerts
app.post("/api/send-alert", async (req: express.Request, res: express.Response) => {
  try {
    const { phoneNumber, subjectName, subjectCode, predictedRate, currentRate, isTest } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ 
        success: false, 
        error: "MISSING_PHONE_NUMBER", 
        message: "Phone number is required." 
      });
    }

    let twilioConfig;
    try {
      twilioConfig = getTwilioClient();
    } catch (e: any) {
      if (e.message === "MISSING_TWILIO_CONFIG") {
        return res.status(200).json({
          success: false,
          error: "MISSING_API_KEYS",
          message: "Twilio API configuration keys are missing or incomplete. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in your environment variables.",
          envState: {
            TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID ? "CONNECTED" : "MISSING",
            TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN ? "CONNECTED" : "MISSING",
            TWILIO_PHONE_NUMBER: process.env.TWILIO_PHONE_NUMBER ? "CONNECTED" : "MISSING",
          }
        });
      }
      throw e;
    }

    let messageBody = "";
    if (isTest) {
      messageBody = `🔔 Self-Attendance Planner SMS: Your phone alert connection is successfully configured! Present & future warnings will arrive here.`;
    } else {
      messageBody = `🚨 ATTENDANCE WARNING! Skipping your next class for ${subjectCode} (${subjectName}) will drop your predicted rate to ${predictedRate.toFixed(1)}% (currently ${currentRate.toFixed(1)}%), falling below your mandatory 75% limit! Please attend this class.`;
    }

    const message = await twilioConfig.client.messages.create({
      body: messageBody,
      to: phoneNumber,
      from: twilioConfig.fromNumber,
    });

    return res.json({ 
      success: true, 
      messageId: message.sid 
    });
  } catch (err: any) {
    console.error("SMS sending error:", err);
    return res.status(500).json({
      success: false,
      error: "SENDING_FAILED",
      message: err.message || "An unknown error occurred while sending the SMS."
    });
  }
});

// Configure Vite middleware or static files
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

initServer().catch(err => {
  console.error("Failed to initialize server:", err);
});

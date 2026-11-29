const { randomInt } = require("node:crypto");
const nodemailer = require("nodemailer");
const { challengeDigest, parseInput, response, database } = require("../lib/challenge");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return response(405, { message: "Use POST" });
  const input = parseInput(event);
  if (!input) return response(400, { message: "A valid email address is required" });
  const { email } = input;
  const client = database();
  try {
    const otp = randomInt(100000, 1000000).toString();
    const digest = challengeDigest(email, otp);
    await client.connect();
    await client.query("CREATE TABLE IF NOT EXISTS otp_codes (email TEXT PRIMARY KEY, otp TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    await client.query("ALTER TABLE otp_codes ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0");
    const issued = await client.query(
      "INSERT INTO otp_codes (email, otp, attempts) VALUES ($1, $2, 0) " +
      "ON CONFLICT (email) DO UPDATE SET otp = EXCLUDED.otp, attempts = 0, created_at = CURRENT_TIMESTAMP " +
      "WHERE otp_codes.created_at <= CURRENT_TIMESTAMP - INTERVAL '1 minute' RETURNING email",
      [email, digest]
    );
    if (!issued.rowCount) return response(429, { message: "Wait one minute before requesting another code" });
    const mail = nodemailer.createTransport({
      service: "gmail", auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
    await mail.sendMail({ from: process.env.EMAIL_USER, to: email, subject: "Your verification code", text: "Your verification code is " + otp + ". It expires in 10 minutes." });
    return response(200, { message: "Verification code sent" });
  } catch {
    return response(500, { message: "Unable to send a verification code" });
  } finally {
    await client.end().catch(() => {});
  }
};

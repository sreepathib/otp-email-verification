const { createHmac } = require("node:crypto");
const { Client } = require("pg");

function challengeDigest(email, code) {
  const key = process.env.OTP_SIGNING_KEY;
  if (!key || Buffer.byteLength(key) < 32) throw new Error("OTP_SIGNING_KEY must be configured");
  return createHmac("sha256", key).update(JSON.stringify([email, code])).digest("hex");
}

function parseInput(event) {
  let data;
  try { data = JSON.parse(event.body || "{}"); } catch { return null; }
  if (!data || typeof data.email !== "string") return null;
  const email = data.email.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { email, otp: data.otp };
}

function response(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) };
}

function database() {
  return new Client({ connectionString: process.env.NETLIFY_DATABASE_URL, ssl: { rejectUnauthorized: true } });
}

module.exports = { challengeDigest, parseInput, response, database };

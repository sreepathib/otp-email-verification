const { challengeDigest, parseInput, response, database } = require("../lib/challenge");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return response(405, { success: false });
  const input = parseInput(event);
  if (!input || typeof input.otp !== "string" || !/^\d{6}$/.test(input.otp)) return response(400, { success: false });
  const client = database();
  try {
    const digest = challengeDigest(input.email, input.otp);
    await client.connect();
    // PostgreSQL locks the row for this update. A successful request consumes the code once.
    const result = await client.query(
      "UPDATE otp_codes SET attempts = attempts + 1, otp = CASE WHEN otp = $2 THEN NULL ELSE otp END " +
      "WHERE email = $1 AND otp IS NOT NULL AND attempts < 5 " +
      "AND created_at > CURRENT_TIMESTAMP - INTERVAL '10 minutes' RETURNING otp IS NULL AS verified",
      [input.email, digest]
    );
    return response(200, { success: result.rows[0]?.verified === true });
  } catch {
    return response(500, { success: false });
  } finally {
    await client.end().catch(() => {});
  }
};

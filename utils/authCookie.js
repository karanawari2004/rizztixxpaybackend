const crypto = require("crypto");
const Session = require("../model/Session");

const SESSION_DURATION = 8 * 60 * 60 * 1000;

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
}

function hashSessionId(sessionId) {
  return crypto
    .createHash("sha256")
    .update(sessionId)
    .digest("hex");
}

async function setAuthCookie(res, account) {
  const sessionId = crypto.randomBytes(32).toString("hex");

  const tokenId = hashSessionId(sessionId);

  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await Session.create({
    tokenId,
    accountId: account._id,
    expiresAt,
  });

  const options = getCookieOptions();

  res.clearCookie("access_token", options);

  res.cookie("session_id", sessionId, {
    ...options,
    maxAge: SESSION_DURATION,
  });
}

function clearAuthCookie(res) {
  const options = getCookieOptions();

  res.clearCookie("session_id", options);
  res.clearCookie("access_token", options);
}

module.exports = {
  setAuthCookie,
  clearAuthCookie,
  hashSessionId,
  SESSION_DURATION,
};
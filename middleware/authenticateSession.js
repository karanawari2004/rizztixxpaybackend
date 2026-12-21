const Session = require("../model/Session");
const Account = require("../model/Account");

const {
  hashSessionId,
  clearAuthCookie,
} = require("../utils/authCookie");

async function authenticateSession(req, res, next) {
  try {
    const sessionId = req.cookies?.session_id;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Please log in",
      });
    }

    const tokenId = hashSessionId(sessionId);

    const session = await Session.findOne({
      tokenId,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      clearAuthCookie(res);

      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    const account = await Account.findById(session.accountId);

    if (!account) {
      await Session.deleteOne({ tokenId });

      clearAuthCookie(res);

      return res.status(401).json({
        success: false,
        message: "Account not found",
      });
    }

    req.user = {
      id: account._id.toString(),
      username: account.username,
      role: account.role,
    };

    req.sessionTokenId = tokenId;

    return next();

  } catch (error) {
    console.error("Session authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
}

module.exports = authenticateSession;
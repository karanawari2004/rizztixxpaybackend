const Account = require("../model/Account");
const Session = require("../model/Session");
const { clearAuthCookie, hashSessionId } = require("../utils/authCookie");

async function authenticateSession(req, res, next) {
  try {
    const sessionId = req.cookies?.session_id;

    // No cookie -> not logged in
    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Please log in",
      });
    }

    // Find the session (no expiry check)
    const sessionTokenId = hashSessionId(sessionId);
    const session = await Session.findOne({ tokenId: sessionTokenId });

    if (!session) {
      clearAuthCookie(res);
      return res.status(401).json({
        success: false,
        message: "Please log in",
      });
    }

    // Find the account for this session
    const account = await Account.findById(session.accountId);

    if (!account) {
      await Session.deleteOne({ tokenId: sessionTokenId });
      clearAuthCookie(res);
      return res.status(401).json({
        success: false,
        message: "Please log in",
      });
    }

    // Logged in: attach user and continue
    req.user = {
      id: account._id.toString(),
      username: account.username,
      role: account.role,
    };
    req.sessionTokenId = sessionTokenId;

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authenticateSession;
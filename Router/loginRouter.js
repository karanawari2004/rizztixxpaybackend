const express = require("express");
const bcrypt = require("bcryptjs");

const Account = require("../model/Account");
const Session = require("../model/Session");

const authenticateSession = require("../middleware/authenticateSession");

const {
  setAuthCookie,
  clearAuthCookie,
  hashSessionId,
} = require("../utils/authCookie");

const router = express.Router();

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    const account = await Account.findOne({
      username: username.trim().toLowerCase(),
    });

    if (
      !account ||
      !(await bcrypt.compare(password, account.passwordHash))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    await setAuthCookie(res, account);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        username: account.username,
        role: account.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
});

// SESSION CHECK
router.get("/session", authenticateSession, (req, res) => {
  return res.status(200).json({
    success: true,
    authenticated: true,
    user: req.user,
  });
});

// LOGOUT
router.post("/logout", async (req, res) => {
  try {
    const sessionId = req.cookies?.session_id;

    if (sessionId) {
      await Session.deleteOne({
        tokenId: hashSessionId(sessionId),
      });
    }

    clearAuthCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });

  } catch (error) {
    console.error("Logout error:", error);

    clearAuthCookie(res);

    return res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
});

module.exports = router;
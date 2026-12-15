const express = require("express");
const authenticateSession = require("../middleware/authenticateSession");

const router = express.Router();

router.use(authenticateSession);

const {
    createAdminData,
    getAdminData,
    getAdminDataById,
    updateAdminData,
    deleteAdminData,
} = require("../controllers/AdminController");

// Create report
router.post("/", createAdminData);

// Get all reports
router.get("/", getAdminData);

// Get report by ID
router.get("/:id", getAdminDataById);

// Update report
router.put("/:id", updateAdminData);

// Delete report
router.delete("/:id", deleteAdminData);

module.exports = router;
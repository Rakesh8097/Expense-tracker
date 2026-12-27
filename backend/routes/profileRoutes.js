
const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const { uploadProfileImage } = require("../controllers/profileController");


router.post(
    "/upload",
    verifyToken,
    upload.single("profile"),
    uploadProfileImage
);

module.exports = router;

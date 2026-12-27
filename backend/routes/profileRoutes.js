
// const express = require("express");
// const router = express.Router();

// const { verifyToken } = require("../middleware/authMiddleware");
// const upload = require("../middleware/uploadMiddleware");

// const {
//     uploadProfileImage,
//     getMyProfile
// } = require("../controllers/profileController");

// // Get logged-in user's profile
// router.get("/", verifyToken, getMyProfile);

// // Upload profile image
// router.post(
//     "/upload",
//     verifyToken,
//     upload.single("profile"),
//     uploadProfileImage
// );

// module.exports = router;

const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    uploadProfileImage,
    getMyProfile
} = require("../controllers/profileController");

router.get("/", verifyToken, getMyProfile);

router.post(
    "/upload",
    verifyToken,
    upload.single("profile"),
    uploadProfileImage
);

module.exports = router;
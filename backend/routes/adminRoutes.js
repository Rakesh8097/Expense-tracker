const express = require("express");
const router = express.Router();

const { verifyToken, authorizeRoles } =
    require("../middleware/authMiddleware");

const { getAllUsers } =
    require("../controllers/adminController");

router.get(
    "/users",
    verifyToken,
    authorizeRoles("admin"),
    getAllUsers
);

module.exports = router;

const db = require("../config/db");
const cloudinary = require("../config/cloudinary");

const uploadProfileImage = (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        const user_id = req.user.user_id;

        // Upload image buffer to Cloudinary
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "expense-tracker/profiles",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return next(error);
                }

                const imageUrl = result.secure_url;

                // Save image URL in TiDB
                const sql = `
                    UPDATE users
                    SET profile_image_url = ?
                    WHERE user_id = ?
                `;

                db.query(sql, [imageUrl, user_id], (err, dbResult) => {
                    if (err) {
                        return next(err);
                    }

                    if (dbResult.affectedRows === 0) {
                        return res.status(404).json({
                            success: false,
                            message: "User not found"
                        });
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Profile image uploaded successfully",
                        image_url: imageUrl
                    });
                });
            }
        );

        uploadStream.end(req.file.buffer);

    } catch (err) {
        next(err);
    }
};

const getMyProfile = (req, res, next) => {
    const user_id = req.user.user_id;

    const sql = `
        SELECT user_id, name, email, role, profile_image_url, created_at
        FROM users
        WHERE user_id = ?
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            return next(err);
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user: results[0]
        });
    });
};

module.exports = {
    uploadProfileImage,
    getMyProfile
};

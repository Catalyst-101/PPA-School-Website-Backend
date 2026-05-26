const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Media = require("../models/Media");

const router = express.Router();

// Ensure the uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Use Disk Storage to save files to the filesystem instead of RAM
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

const mediaFields = [
    { name: "video_1", maxCount: 1 },
    { name: "about_1", maxCount: 1 },
    { name: "about_2", maxCount: 1 },
    { name: "about_3", maxCount: 1 },
    { name: "campus", maxCount: 1 },
    { name: "program_1", maxCount: 1 },
    { name: "program_2", maxCount: 1 },
    { name: "program_3", maxCount: 1 },
    { name: "program_4", maxCount: 1 },
    { name: "hero_1", maxCount: 1 },
    { name: "hero_2", maxCount: 1 },
    { name: "hero_3", maxCount: 1 },
    { name: "hero_4", maxCount: 1 },
    { name: "hero_5", maxCount: 1 },
    { name: "hero_6", maxCount: 1 },
    { name: "hero_7", maxCount: 1 }
];


router.get("/all", async (req, res) => {
    try {

        const media = await Media.findOne().select("-__v");

        if (!media) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Media fetched successfully",
            data: media
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
});

const deleteFile = (fileUrl) => {
    if (!fileUrl) return;

    const fileName = fileUrl.replace("/uploads/", "");
    const filePath = path.join(uploadDir, fileName);

    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (error) {
        console.error("File delete error:", error.message);
    }
};

// Delete entire media document
router.delete("/all", async (req, res) => {
    try {
        const mediaData = await Media.findOne();

        if (!mediaData) {
            return res.status(404).json({
                success: false,
                message: "Media not found"
            });
        }

        const singleFields = [
            "video_1",
            "about_1",
            "about_2",
            "about_3",
            "campus",
            "program_1",
            "program_2",
            "program_3",
            "program_4",
            "hero_1",
            "hero_2",
            "hero_3",
            "hero_4",
            "hero_5",
            "hero_6",
            "hero_7"
        ];

        singleFields.forEach((field) => {
            deleteFile(mediaData[field]);
        });

        await Media.deleteOne({ _id: mediaData._id });

        res.status(200).json({
            success: true,
            message: "All media and files deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete media
router.delete("/:field", async (req, res) => {
    try {
        const { field } = req.params;

        const mediaData = await Media.findOne();

        if (!mediaData || !mediaData[field]) {
            return res.status(404).send("Media not found");
        }

        // Delete the file
        const filePath = path.join(uploadDir, mediaData[field].replace('/uploads/', ''));
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (err) {
            console.error("Failed to delete file:", err);
        }

        // Remove from database
        mediaData[field] = null;
        await mediaData.save();

        res.status(200).json({
            success: true,
            message: "Media deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Upload / update media
router.put("/update", upload.fields(mediaFields), async (req, res) => {
    try {
        const updateData = {};

        // Fetch existing media to delete old files
        const existingMedia = await Media.findOne();

        const singleFields = [
            "video_1",
            "about_1",
            "about_2",
            "about_3",
            "campus",
            "program_1",
            "program_2",
            "program_3",
            "program_4",
            "hero_1",
            "hero_2",
            "hero_3",
            "hero_4",
            "hero_5",
            "hero_6",
            "hero_7"
        ];

        singleFields.forEach((field) => {
            if (req.files && req.files[field] && req.files[field][0]) {
                updateData[field] = `/uploads/${req.files[field][0].filename}`;

                // Delete old file if it exists
                if (existingMedia && existingMedia[field]) {
                    const oldPath = path.join(uploadDir, existingMedia[field].replace('/uploads/', ''));
                    try {
                        if (fs.existsSync(oldPath)) {
                            fs.unlinkSync(oldPath);
                        }
                    } catch (err) {
                        console.error("Failed to delete old file:", err);
                    }
                }
            }
        });

        const mediaData = await Media.findOneAndUpdate(
            {},
            { $set: updateData },
            {
                upsert: true,
                new: true,
                runValidators: false
            }
        );

        res.status(200).json({
            success: true,
            message: "Media updated successfully",
            data: mediaData
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get single media image/video
router.get("/:field", async (req, res) => {
    try {
        const { field } = req.params;

        const mediaData = await Media.findOne();

        if (!mediaData || !mediaData[field]) {
            return res.status(404).send("Media not found");
        }

        // Redirect to the static URL where the file is served
        res.redirect(mediaData[field]);

    } catch (error) {
        res.status(500).send(error.message);
    }
});



module.exports = router;
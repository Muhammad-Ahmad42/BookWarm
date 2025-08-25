import express from "express";
import mongoose from "mongoose";
import multer from "multer";
import { GridFsStorage } from "multer-gridfs-storage";
import Book from "../models/Book.js";
import protectionRoute from "../middlewear/auth.middlewear.js";

const router = express.Router();

// GridFS Storage
const storage = new GridFsStorage({
    url: process.env.MONGO_URI,
    file: (req, file) => {
        return {
            filename: `${Date.now()}-${file.originalname}`,
            bucketName: "uploads",
        };
    },
});
const upload = multer({ storage });

router.post("/add", protectionRoute, upload.single("image"), async (req, res) => {
    try {
        const { title, caption, rating, user } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: "Image is required" });
        }

        if (!title || !caption || !rating || !user) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const newBook = new Book({
            title,
            caption,
            image: req.file.id,
            rating,
            user: req.user._id,
        });

        const savedBook = await newBook.save();
        res.status(201).json(savedBook);
    } catch (error) {
        console.error("Add book error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/", async (req, res) => {
    try {
        const page = req.query.page || 1;
        const limit = req.query.limit || 10;
        const skip = (page - 1) * limit;
        const books = await Book.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "username profileImage");
        res.status(200).json(books);
        const totalBooks = await Book.countDocuments();
        res.send({
            books,
            currentPage: page,
            totalPages: Math.ceil(totalBooks / limit),
        })
    } catch (error) {
        console.error("Get books error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
})
router.delete("/:id", protectionRoute, async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }
        if (book.image) {
            gfs.remove({ _id: book.image, root: "uploads" }, (err) => {
                if (err) {
                    console.error("Error deleting image:", err);
                }
            });
        }
        await book.deleteOne();
        res.status(200).json({ message: "Book deleted successfully" });
    } catch (error) {
        console.error("Delete book error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

router.get("/user", protectionRoute, async (req, res) => {
    try {
        const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(books);
    } catch (error) {
        console.error("Get user books error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

export default router;
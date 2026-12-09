
import db from "../config/db.js";
import fs from "fs";
import path from "path";

// Helper: Delete an uploaded image
const deleteImage = (imagePath) => {
  if (!imagePath) return;

  const filePath = path.join(
    process.cwd(),
    imagePath.replace(/^\/+/, "")
  );

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Image deletion failed:", error.message);
    }
  });
};

// Helper: Validate blog ID
const isValidId = (id) => /^\d+$/.test(id);

// Get all blogs
export const getAllBlogs = async (req, res) => {
  try {
    const [blogs] = await db.query(
      "SELECT * FROM blogs ORDER BY created_at DESC"
    );

    res.status(200).json({
      success: true,
      count: blogs.length,
      blogs,
    });
  } catch (error) {
    console.error("Get blogs error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch blogs",
      error: error.message,
    });
  }
};

// Get single blog
export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const [blogs] = await db.query(
      "SELECT * FROM blogs WHERE id = ?",
      [id]
    );

    if (blogs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      blog: blogs[0],
    });
  } catch (error) {
    console.error("Get blog error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch blog",
      error: error.message,
    });
  }
};

// Create blog
export const createBlog = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      author,
      publish_date,
    } = req.body;

    if (
      !title?.trim() ||
      title.trim().length < 5 ||
      !description?.trim() ||
      description.trim().length < 20 ||
      !publish_date
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Title must have at least 5 characters, description at least 20 characters, and publish date is required.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a blog image",
      });
    }

    const image = `/uploads/${req.file.filename}`;

    const [result] = await db.query(
      `INSERT INTO blogs
       (title, description, category, image, author, publish_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description.trim(),
        category?.trim() || "General",
        image,
        author?.trim() || "Admin",
        publish_date,
      ]
    );

    const [blogs] = await db.query(
      "SELECT * FROM blogs WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog: blogs[0],
    });
  } catch (error) {
    if (req.file) {
      deleteImage(`/uploads/${req.file.filename}`);
    }

    console.error("Create blog error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create blog",
      error: error.message,
    });
  }
};

// Update blog
export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      category,
      author,
      publish_date,
    } = req.body;

    if (!isValidId(id)) {
      if (req.file) {
        deleteImage(`/uploads/${req.file.filename}`);
      }

      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    if (
      !title?.trim() ||
      title.trim().length < 5 ||
      !description?.trim() ||
      description.trim().length < 20 ||
      !publish_date
    ) {
      if (req.file) {
        deleteImage(`/uploads/${req.file.filename}`);
      }

      return res.status(400).json({
        success: false,
        message: "Please provide a valid title, description, and publish date.",
      });
    }

    const [existingBlogs] = await db.query(
      "SELECT * FROM blogs WHERE id = ?",
      [id]
    );

    if (existingBlogs.length === 0) {
      if (req.file) {
        deleteImage(`/uploads/${req.file.filename}`);
      }

      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    const existingBlog = existingBlogs[0];

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : existingBlog.image;

    await db.query(
      `UPDATE blogs
       SET title = ?,
           description = ?,
           category = ?,
           image = ?,
           author = ?,
           publish_date = ?
       WHERE id = ?`,
      [
        title.trim(),
        description.trim(),
        category?.trim() || "General",
        image,
        author?.trim() || existingBlog.author || "Admin",
        publish_date,
        id,
      ]
    );

    // Delete old image only after successful database update
    if (req.file && existingBlog.image) {
      deleteImage(existingBlog.image);
    }

    const [updatedBlogs] = await db.query(
      "SELECT * FROM blogs WHERE id = ?",
      [id]
    );

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog: updatedBlogs[0],
    });
  } catch (error) {
    if (req.file) {
      deleteImage(`/uploads/${req.file.filename}`);
    }

    console.error("Update blog error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update blog",
      error: error.message,
    });
  }
};

// Delete blog
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const [blogs] = await db.query(
      "SELECT * FROM blogs WHERE id = ?",
      [id]
    );

    if (blogs.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    await db.query(
      "DELETE FROM blogs WHERE id = ?",
      [id]
    );

    if (blogs[0].image) {
      deleteImage(blogs[0].image);
    }

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("Delete blog error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete blog",
      error: error.message,
    });
  }
};

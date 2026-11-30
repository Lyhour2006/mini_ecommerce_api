const express = require("express");
const router = express.Router();

const db = require("../config/database");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Get all categories
router.get("/", async (req, res) => {
    try {
        const [categories] = await db.query(
            "SELECT * FROM categories"
        );
        
        res.status(200).json({
            status: "success",
            data: categories
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve categories"
        });

    }
});

// GET - Get category by ID
router.get("/:id", async(req, res) => {
    try {
        const { id } = req.params;
        
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                status: "error",
                message: "Invalid category!"
            });
        }

        const [category] = await db.query(
            "SELECT * FROM categories WHERE id =?",
            [id]
        );

        if (category.length === 0){
            return res.status(404).json({
                status: "error",
                message: "Category not found"
            });
        }
        return res.status(200).json({
            status: "success",
            data: category[0]
        });
    } catch (error) {
        console.error("Get category error: ", error);
        return res.status(500).json({
            status: "error",
            message: "Internal server error!"
        });
    }
});

// POST - Create a new category
router.post("/", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const { name, description } = req.body;
        
        if (!name) {
            return res.status(400).json({
                status: "error",
                message: "Category name is required"
            });
        }

        const [result] = await db.query(
            "INSERT INTO categories (name, description) VALUES (?, ?)",
            [name, description || null]
        );

        res.status(201).json({
            status: "success",
            message: "Category created successfully",
            data: {
                id: result.insertId,
                name,
                description
            }
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to create category"
        });
    }
});

// PUT - Update a category by ID
router.put("/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                status: "error",
                message: "Category name is required"
            });
        }

        const [result] = await db.query(
            "UPDATE categories SET name = ?, description = ? WHERE id = ?",
            [name, description || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "error",
                message: "Category not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Category updated successfully"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to update category"
        });
    }
});

// DELETE - Delete a category by ID
router.delete("/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM categories WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "error",
                message: "Category not found"
            });
        }
        res.status(200).json({
            status: "success",
            message: "Category deleted successfully"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message : "Cannot delete the category...!"
        });
    }
})

module.exports = router;
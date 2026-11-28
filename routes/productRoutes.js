const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const db = require("../config/database");

//Get all products
router.get("/", async (req, res) => {
    try {
    //     const [products] = await db.query(`
    //         SELECT products.*, categories.name AS category_name
    //         FROM products
    //         JOIN categories
    //         ON products.category_id = categories.id;
    //     `);

    //     res.status(200).json({
    //         status: "success",
    //         data: products
    //     });
    // } catch (error) {
    //     console.error(error);

    //     res.status(500).json({
    //         status: "error",
    //         message: "Failed to retrieve products"
    //     });
    // }

    // Implement search by product name using query parameters
        const { search, category_id } = req.query;

        let sql = `
            SELECT products.*, categories.name AS category_name
            FROM products
            JOIN categories
            ON products.category_id = categories.id
        `;

        let params = [];
        
        let conditions = [];
        if (search) {
            conditions.push("products.name LIKE ?");
            params.push(`%${search}%`);
        }

        if (category_id) {
            conditions.push("products.category_id = ?");
            params.push(category_id);
        }

        if(conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        const [products] = await db.query(sql, params);

        res.status(200).json({
            status: "success",
            data: products
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve products"
        });
    }
});

// POST - Create a new product
router.post("/", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body;

        //Validate rquired fields
        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            price === undefined ||
            price < 0 ||
            stock === undefined ||
            category_id === undefined
        ) {
            return res.status(400).json({
                status: "error",
                message: "Name, price, stock and category_id are required or it is not valid value!"
            });
        }
        //Validate stocks number
        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                status: "error",
                message: "Stock must be a non-negative number!"
            });
        }
        //Validate categoy_id
        if (!Number.isInteger(category_id) || category_id <= 0){
            return res.status(400).json({
                status: "error",
                message: "Category ID must be a positive integer!"
            });
        }
        const [category] = await db.query(
            "SELECT id FROM categories WHERE id =?",
            [category_id]
        );
        if (category.length === 0){
            return res.status(404).json({
                status: "error",
                message: "Category not found!"
            });
        }

        // Insert the new product into the database
        const [result] = await db.query(
            `INSERT INTO products 
            (name, description, price, stock, image, category_id)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                price,
                stock,
                image || null,
                category_id
            ]
        );

        res.status(201).json({
            status: "success",
            message: "Product created successfully",
            data: {
                id: result.insertId,
                name,
                description,
                price,
                stock,
                image,
                category_id
            }
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Cannot create product!"
        });
    }
});

// PUT - Update a product by ID
router.put("/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            price,
            stock,
            image,
            category_id
        } = req.body;

        const [result] = await db.query(
            `UPDATE products
            SET name = ?,
                description = ?,
                price = ?,
                stock = ?,
                image = ?,
                category_id = ?
            WHERE id = ?`,
            [
                name,
                description,
                price,
                stock,
                image,
                category_id,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "error",
                message: "Product not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Product updated successfully"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to update product"
        });
    }
});

// DELETE - Delete a product by ID
router.delete("/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
    try {
        const { id } = req.params;
        
        const [result] = await db.query(
            "DELETE FROM products WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "error",
                message: "Product not found"
            });
        }
        res.status(200).json({
            status: "success",
            message: "Product deleted successfully"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to delete product"
        });
    }
});

// GET - Get a product by ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [product] = await db.query(
            `SELECT products.*, categories.name AS category_name
            FROM products
            JOIN categories
            ON products.category_id = categories.id
            WHERE products.id = ?`,
            [id]
        );

        if (product.length === 0) {
            return res.status(404).json({
                status: "error",
                message: "Product not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: product[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "error",
            message: "Failed to retrieve product"
        });
    }
})

module.exports = router;
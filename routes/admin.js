import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import connection from "../db/connection.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

async function RoleChecker(token) {
  try {
    // 1️⃣ Verify and decode the token
    const decoded = jwt.verify(token, "arkaed005478");

    // 2️⃣ Get the user ID from the token payload
    const userId = decoded.id;

    // 3️⃣ Fetch that user's role from the database
    const [rows] = await connection
      .promise()
      .query("SELECT role FROM users WHERE id = ?", [userId]);

    if (rows.length === 0) {
      throw new Error("User not found");
    }

    // 4️⃣ Return the user's role
    return rows[0].role;
  } catch (error) {
    console.error("Error checking role:", error);
    return null; // or throw error, depending on usage
  }
}

router.get("/users", async (req, res) => {
  try {
    const [rows] = await connection
      .promise()
      .query("SELECT id, name, email,role, created_at FROM users");

    // Return the results as JSON
    res.json(rows);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error while fetching users" });
  }
});

router.delete("/users", async (req, res) => {
  const { userId } = req.body;

  // ✅ Check if ID was provided
  if (!userId) {
    return res
      .status(400)
      .json({ message: "❌ Missing user ID in request body" });
  }

  try {
    const [result] = await connection
      .promise()
      .query("DELETE FROM users WHERE id = ?", [userId]);

    // ✅ Check if a user was actually deleted
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "⚠️ User not found" });
    }

    // ✅ Success response
    res.status(200).json({ message: "✅ User deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting user:", error);
    res.status(500).json({ message: "Server error while deleting user" });
  }
});

router.post("/users", async (req, res) => {
  const { name, password, email, role } = req.body;

  try {
    // 1. Validate input
    if (!name || !password || !email || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 2. Check if user already exists
    const [existing] = await connection
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [email]);

    if (existing.length > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    // 4. Insert new user
    const [result] = await connection
      .promise()
      .query(
        "INSERT INTO users (name,userId, email, password, role) VALUES (?,?, ?, ?, ?)",
        [name, userId, email, hashedPassword, role]
      );

    // 5. Respond success
    res.status(201).json({
      message: "User created successfully",
      data: {
        id: result.insertId,
        name,
        email,
        role,
        created_at: new Date().toLocaleString(),
      },
    });
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ message: "Server error while creating user" });
  }
});

router.post("/product", async (req, res) => {
  try {
    const { name, description, price, stock, category, status, image } =
      req.body;

    // 1️⃣ Validate required fields
    if (!name || !price || !category) {
      return res
        .status(400)
        .json({ message: "Name, price, and category are required" });
    }

    // 2️⃣ Default values if missing
    const productStatus = status || "active";
    const productStock = stock || 0;

    // 3️⃣ Insert into DB
    const unique_id = uuidv4();
    const [result] = await connection.promise().query(
      `INSERT INTO products (unique_id,name, description, price, stock, category, status, image_url)
       VALUES (?,?, ?, ?, ?, ?, ?, ?)`,
      [
        unique_id,
        name,
        description,
        price,
        productStock,
        category,
        productStatus,
        image,
      ]
    );

    // 4️⃣ Return success
    res.status(201).json({
      message: "✅ Product added successfully",
      productId: result.insertId,
    });
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: "Server error while adding product" });
  }
});

router.get("/product", async (req, res) => {
  try {
    const [products] = await connection
      .promise()
      .query("SELECT * FROM products");
    res
      .status(200)
      .json({ message: "Products fetched successfully", products });
  } catch (err) {
    console.error("❌ Error while getting products:", err);
    res.status(500).json({ message: "Error while getting products" });
  }
});

router.delete("/product", async (req, res) => {
  const { productId } = req.body;

  if (!productId) {
    return res
      .status(400)
      .json({ message: "❌ Missing productId in request body" + productId });
  }

  try {
    const [result] = await connection
      .promise()
      .query("DELETE FROM products WHERE unique_id = ?", [productId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "⚠️ Product not found" });
    }

    res.status(200).json({ message: "✅ Product deleted successfully" });
  } catch (err) {
    console.error("❌ Error while deleting product:", err);
    res.status(500).json({ message: "Error while deleting product" });
  }
});

router.put("/product", async (req, res) => {
  try {
    const { productId, name, description, price, stock, category, status, image } =
      req.body;

    // 1️⃣ Validate product ID
    if (!productId) {
      return res
        .status(400)
        .json({ message: "Product ID is required" });
    }

    // 2️⃣ Check if product exists
    const [existingProduct] = await connection.promise().query(
      `SELECT * FROM products WHERE unique_id = ?`,
      [productId]
    );

    if (existingProduct.length === 0) {
      return res
        .status(404)
        .json({ message: "Product not found" });
    }

    // 3️⃣ Build dynamic update query based on provided fields
    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push("name = ?");
      values.push(name);
    }
    if (description !== undefined) {
      updates.push("description = ?");
      values.push(description);
    }
    if (price !== undefined) {
      updates.push("price = ?");
      values.push(price);
    }
    if (stock !== undefined) {
      updates.push("stock = ?");
      values.push(stock);
    }
    if (category !== undefined) {
      updates.push("category = ?");
      values.push(category);
    }
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }
    if (image !== undefined) {
      updates.push("image_url = ?");
      values.push(image);
    }

    // Always update timestamp
    updates.push("updated_at = NOW()");

    // 4️⃣ Check if there are fields to update
    if (updates.length === 1) { // Only updated_at
      return res
        .status(400)
        .json({ message: "No fields to update" });
    }

    // 5️⃣ Add productId to values array
    values.push(productId);

    // 6️⃣ Execute update query
    const query = `UPDATE products SET ${updates.join(", ")} WHERE unique_id = ?`;
    const [result] = await connection.promise().query(query, values);

    // 7️⃣ Check if update was successful
    if (result.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Failed to update product" });
    }

    // 8️⃣ Return success with updated product
    const [updatedProduct] = await connection.promise().query(
      `SELECT * FROM products WHERE unique_id = ?`,
      [productId]
    );

    res.status(200).json({
      message: "✅ Product updated successfully",
      product: updatedProduct[0],
    });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Server error while updating product" });
  }
});

router.get("/orders", async (req, res) => {
  try {
    const [rows] = await connection.promise().query(
      `
        SELECT 
          id, 
          order_id, 
          product_id,
          created_at, 
          quantity, 
          (quantity * price) AS total, 
          status 
        FROM orders 
        ORDER BY created_at DESC
        `
    );
    res.json({ orders: rows });
  } catch (err) {
    console.error("❌ Error fetching orders:", err);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
});

router.put("/orders/deliver", async (req, res) => {
  const { order_id } = req.body;
  try {
    await connection
      .promise()
      .query("UPDATE orders SET status = 'delivered' WHERE order_id = ?", [
        order_id,
      ]);

    res.json({ message: "Order marked as delivered successfully" });
  } catch (error) {
    console.error("Error updating order:", error);
    res.status(500).json({ message: "Server error updating order" });
  }
});

router.get("/products/stats", async (req, res) => {
  try {
    const [productRows] = await connection
      .promise()
      .query("SELECT COUNT(*) AS count FROM products");

    const [userRows] = await connection
      .promise()
      .query("SELECT COUNT(*) AS count FROM users WHERE role = ?", ["user"]);

    const [income] = await connection.promise().query(`
    SELECT SUM(price * quantity) AS total_income
    FROM orders
    WHERE status = 'delivered'
    `);

    const [expectedIncome] = await connection.promise().query(`
    SELECT SUM(price * quantity) AS total_income
    FROM orders
    WHERE status = 'active'
    `);

    // const [newestProductRows] = await connection
    //   .promise()
    //   .query(
    //     "SELECT name, price FROM products ORDER BY created_at DESC LIMIT 1"
    //   );

    // Prepare final response
    const stats = {
      totalProducts: productRows[0].count,
      totalUsers: userRows[0].count,
      income : income[0].total_income,
      expectedIncome: expectedIncome[0].total_income,
      // newestProductName: newestProductRows[0]?.name || null,
      // newestProductPrice: newestProductRows[0]?.price || null,
    };

    res.json(stats);
  } catch (err) {
    console.error("❌ Error while getting products:", err);
    res.status(500).json({ message: "Error while getting data" });
  }
});

router.get("/sales/analytics", async (req, res) => {
  try {
    const [rows] = await connection.promise().query(`
      SELECT 
        DATE_FORMAT(created_at, '%b') AS month,
        COUNT(*) AS orders,
        SUM(quantity) AS sales,
        SUM(price * quantity) AS revenue
      FROM orders
        WHERE status = 'delivered'
      GROUP BY month
      ORDER BY MONTH(created_at)
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

router.get("/products/distribution", async (req, res) => {
  try {
    // Get all categories and count how many products in each
    const [rows] = await connection
      .promise()
      .query(
        "SELECT category, COUNT(*) AS count FROM products GROUP BY category"
      );

    // Convert SQL result into chart-friendly format
    const distribution = rows.map((row) => ({
      name: row.category,
      value: row.count,
    }));

    res.json(distribution);
  } catch (error) {
    console.error("Error fetching product distribution:", error);
    res
      .status(500)
      .json({ message: "Server error while fetching product distribution" });
  }
});

export default router;

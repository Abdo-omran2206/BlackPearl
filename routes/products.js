import express from "express";
import connection from "../db/connection.js";

const router = express.Router();


router.get("/", async (req, res) => {
  try {
    const [products] = await connection
      .promise()
      .query("SELECT * FROM products WHERE status = 'active'");
    res
      .status(200)
      .json({ message: "Products fetched successfully", products });
  } catch (err) {
    console.error("❌ Error while getting products:", err);
    res.status(500).json({ message: "Error while getting products" });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [product] = await connection
      .promise()
      .query("SELECT * FROM products WHERE unique_id = ?", [id]);
    res.status(200).json({ message: "Product fetched successfully", product });
  } catch (err) {
    console.error("❌ Error while getting product:", err);
    res.status(500).json({ message: "Error while getting product" });
  }
});

router.get("/category", async (req, res) => {
  try {
    const [categories] = await connection
      .promise()
      .query("SELECT DISTINCT category FROM products");
    res
      .status(200)
      .json({ message: "Categories fetched successfully", categories });
  } catch (err) {
    console.error("❌ Error while getting categories:", err);
    res.status(500).json({ message: "Error while getting categories" });
  }
});

router.get("/category/:category", async (req, res) => {
  const { category } = req.params;
  try {
    const [products] = await connection
      .promise()
      .query("SELECT * FROM products WHERE category = ?", [category]);
    res
      .status(200)
      .json({ message: "Products fetched successfully", products });
  } catch (err) {
    console.error("❌ Error while getting products by category:", err);
    res
      .status(500)
      .json({ message: "Error while getting products by category" });
  }
});

router.get("/search/:query", async (req, res) => {
  const { query } = req.params;
  try {
    const [products] = await connection
      .promise()
      .query("SELECT * FROM products WHERE name LIKE ?", [`%${query}%`]);
    res
      .status(200)
      .json({ message: "Products fetched successfully", products });
  } catch (err) {
    console.error("❌ Error while getting products by search:", err);
    res.status(500).json({ message: "Error while getting products by search" });
  }
});
  
router.get("/featured/latest", async (req, res) => {
  try {
    const [products] = await connection.promise().query(
      "SELECT * FROM products ORDER BY created_at DESC LIMIT 9"
    );
    res
      .status(200)
      .json({ message: "Latest featured products fetched successfully", products })
  } catch (err) {
    console.error("❌ Error while getting latest featured products:", err);
    res.status(500).json({ message: "Error while getting latest featured products" });
  }
});

export default router;

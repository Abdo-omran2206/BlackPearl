import express from "express";
import connection from "../db/connection.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

router.post("/", async (req, res) => {
  const { productId, quantity, userId, price } = req.body;

  try {
    if (!productId || !userId || !price) {
      return res
        .status(400)
        .json({ message: "productId, userId, and price are required." });
    }

    // Check if the product already exists in the user's cart
    const [existing] = await connection
      .promise()
      .query(
        "SELECT * FROM cart WHERE user_id = ? AND product_id = ? AND status = 'waited'",
        [userId, productId]
      );

    if (existing.length > 0) {
      // Update quantity if already exists
      await connection
        .promise()
        .query(
          "UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?",
          [quantity || 1, userId, productId]
        );

      return res.json({ message: "Cart updated successfully." });
    }

    // Insert new item
    await connection
      .promise()
      .query(
        "INSERT INTO cart (user_id, product_id,status, quantity, price) VALUES (? ,? , ?, ?, ?)",
        [userId, productId, "waited", quantity || 1, price]
      );

    res.json({ message: "Added to cart successfully." });
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ message: "Server error while adding to cart." });
  }
});

// Helper to fetch product info
async function ProductData(prID) {
  const [data] = await connection
    .promise()
    .query("SELECT name, image_url FROM products WHERE unique_id = ?", [prID]);
  return data[0]; // return first product only
}

// GET /api/cart?userId=1
router.get("/", async (req, res) => {
  const { userId } = req.query;

  try {
    if (!userId) {
      return res.status(400).json({ message: "userId is required." });
    }

    // Fetch all cart items for this user
    const [cartItems] = await connection
      .promise()
      .query("SELECT * FROM cart WHERE user_id = ? AND status = ?", [
        userId,
        "waited",
      ]);

    if (cartItems.length === 0) {
      return res.json({ cart: [] });
    }

    // Attach product details to each cart item (parallel fetching)
    const enrichedCart = await Promise.all(
      cartItems.map(async (item) => {
        const product = await ProductData(item.product_id);
        return {
          ...item,
          product_name: product?.name || "Unknown Product",
          product_image: product?.image_url || null,
        };
      })
    );

    res.json({ cart: enrichedCart });
  } catch (error) {
    console.error("❌ Error fetching cart:", error);
    res.status(500).json({ message: "Server error while fetching cart." });
  }
});

router.delete("/", async (req, res) => {
  try {
    const { product_id, userId } = req.body;

    // 🧩 Validate input
    if (!product_id || !userId) {
      return res
        .status(400)
        .json({ message: "product_id and userId are required." });
    }

    // 🗑️ Delete item from cart
    const [result] = await connection
      .promise()
      .query("DELETE FROM cart WHERE product_id = ? AND user_id = ?", [
        product_id,
        userId,
      ]);

    // ⚠️ Check if nothing was deleted
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "Item not found in cart or already removed." });
    }

    // ✅ Success
    res.status(200).json({
      message: "✅ Item removed from cart successfully.",
      deleted: result.affectedRows,
    });
  } catch (err) {
    console.error("❌ Failed to remove item:", err);
    res
      .status(500)
      .json({ message: "Failed to remove item. Please try again later." });
  }
});

router.put("/checkout", async (req, res) => {
  const { userId } = req.body;

  try {
    if (!userId) {
      return res.status(400).json({ message: "userId is required." });
    }

    const order_id = uuidv4();

    // 🧩 1. Move items from cart → orders
    const [insertResult] = await connection.promise().query(
      `
      INSERT INTO orders (user_id, product_id, quantity, price, status, order_id, created_at)
      SELECT user_id, product_id, quantity, price, 'active', ?, NOW()
      FROM cart
      WHERE user_id = ?
      `,
      [order_id, userId]
    );

    if (insertResult.affectedRows === 0) {
      return res.status(404).json({ message: "No items in cart to checkout." });
    }

    // 🧮 2. Decrease product stock based on purchased quantity
    await connection.promise().query(
      `
      UPDATE products p
      JOIN cart c ON p.unique_id = c.product_id
      SET p.stock = p.stock - c.quantity
      WHERE c.user_id = ?;
      `,
      [userId]
    );

    // 🧹 2. Clear user's cart
    await connection
      .promise()
      .query("DELETE FROM cart WHERE user_id = ?", [userId]);

    // 🎉 3. Respond with success and details
    res.status(200).json({
      message: "✅ Checkout completed successfully.",
      order_id,
      insertedOrders: insertResult.affectedRows,
    });
  } catch (err) {
    console.error("❌ Checkout failed:", err);
    res.status(500).json({ message: "Checkout failed." });
  }
});

router.get("/orders", async (req, res) => {
  const { userId } = req.query; // you can also use req.body if you send POST

  try {
    if (!userId) {
      return res.status(400).json({ message: "userId is required." });
    }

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
        WHERE user_id = ? 
        ORDER BY created_at DESC
        `,
      [userId]
    );

    res.json({ orders: rows });
  } catch (err) {
    console.error("❌ Error fetching orders:", err);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
});

router.put("/orders/status", async (req, res) => {
  const { order_id, userId, status } = req.body;

  if (!order_id || !userId || !status) {
    return res.status(400).json({
      message: "order_id, userId, and status are required.",
    });
  }

  const conn = await connection.promise();

  try {
    await conn.query("START TRANSACTION");

    // لو الكانسيل بس، ارجع كمية المنتج
    if (status === "cancele") {
      const [orderRows] = await conn.query(
        "SELECT quantity, product_id FROM orders WHERE order_id = ? AND user_id = ?",
        [order_id, userId]
      );

      if (orderRows.length === 0) {
        await conn.query("ROLLBACK");
        return res.status(404).json({ message: "Order not found." });
      }

      const { product_id, quantity } = orderRows[0];

      await conn.query(
        `
        UPDATE products
        SET stock = stock + ?
        WHERE unique_id = ?
        `,
        [quantity, product_id]
      );
    }

    // تحديث حالة الطلب
    const [updateResult] = await conn.query(
      `
      UPDATE orders 
      SET status = ? 
      WHERE user_id = ? AND order_id = ?
      `,
      [status, userId, order_id]
    );

    if (updateResult.affectedRows === 0) {
      await conn.query("ROLLBACK");
      return res
        .status(404)
        .json({ message: "Order not found or no change made." });
    }

    // لو كل حاجة مشيت
    await conn.query("COMMIT");

    res.status(200).json({
      message: "Order status updated successfully.",
    });
  } catch (err) {
    console.error("❌ Error updating order status:", err);
    await connection.promise().query("ROLLBACK");
    res.status(500).json({ message: "Failed to update order status." });
  }
});


export default router;

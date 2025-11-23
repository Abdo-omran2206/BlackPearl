import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import createTables from "./db/createtables.js";
import userRoutes from "./routes/users.js";
import productsRoutes from "./routes/products.js";
import adminRoutes from "./routes/admin.js";
import cartRoutes from "./routes/cart.js"

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Simple test route
app.get("/", (req, res) => {
  res.send("🚀 BlackPearl API ");
});

app.use("/api/users", userRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);

const PORT = process.env.PORT || 5000;

try {
  createTables();
} catch (err) {
  console.error("❌ Database setup failed:", err);
}

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);

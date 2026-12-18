import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { products } from "./data/products.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const orderSchema = new mongoose.Schema({
  items: [{ id: String, name: String, price: Number, quantity: Number }],
  subtotal: Number,
  delivery: Number,
  total: Number,
  customer: { name: String, email: String, address: String }
}, { timestamps: true });
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

async function connectDatabase() {
  if (!process.env.MONGODB_URI) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.warn("MongoDB unavailable; using demo data:", error.message);
  }
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/products", (req, res) => {
  const { category, search } = req.query;
  let result = products;
  if (category && category !== "All") result = result.filter((item) => item.category === category);
  if (search) {
    const term = search.toLowerCase();
    result = result.filter((item) =>
      item.name.toLowerCase().includes(term) || item.category.toLowerCase().includes(term));
  }
  res.json(result);
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

app.post("/api/orders", async (req, res) => {
  const { items = [], customer = {} } = req.body;
  if (!items.length) return res.status(400).json({ message: "Cart is empty" });
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal >= 35 ? 0 : 4.99;
  const orderData = { items, subtotal, delivery, total: subtotal + delivery, customer };
  if (mongoose.connection.readyState === 1) {
    const order = await Order.create(orderData);
    return res.status(201).json({ orderId: order.id, ...orderData });
  }
  res.status(201).json({ orderId: `FB-${Date.now().toString().slice(-6)}`, ...orderData });
});

const port = process.env.PORT || 5000;
connectDatabase().finally(() => app.listen(port, () => console.log(`FreshBasket API running on port ${port}`)));

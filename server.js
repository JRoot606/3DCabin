const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

const ORDERS_FILE = path.join(__dirname, "orders.jsonl");

const ALLOWED_PRINT_IDS = [
  "tiny-dragon",
  "desk-plant-pot",
  "cable-organizer",
  "mini-sci-fi-crate",
  "phone-stand",
  "keychain-tag"
];

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));

app.post("/api/order", (req, res) => {
  const { printId, quantity, customerName, email, shippingAddress, notes } = req.body;

  if (!printId || !ALLOWED_PRINT_IDS.includes(printId)) {
    return res.status(400).json({ ok: false, message: "Please select a valid print." });
  }

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ ok: false, message: "Quantity must be a whole number greater than 0." });
  }

  if (!customerName || !email || !shippingAddress) {
    return res.status(400).json({ ok: false, message: "Name, email, and shipping address are required." });
  }

  const order = {
    timestamp: new Date().toISOString(),
    printId,
    quantity: qty,
    customerName,
    email,
    shippingAddress,
    notes: notes || ""
  };

  console.log("\n✅ NEW ORDER REQUEST RECEIVED:");
  console.log(order);

  fs.appendFile(ORDERS_FILE, JSON.stringify(order) + "\n", (err) => {
    if (err) {
      console.error("❌ Could not write order to file:", err);
      return res.status(500).json({ ok: false, message: "Server error saving order. Try again." });
    }

    return res.json({
      ok: true,
      message: "Thanks! Your order request was submitted. I’ll reach out soon 🧡"
    });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
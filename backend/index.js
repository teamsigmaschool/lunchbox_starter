import express from "express";
import cors from "cors";
import { newDb } from "pg-mem";

const app = express();
app.use(cors());

// In-memory PostgreSQL database. Data resets on every restart.
const { Pool } = newDb().adapters.createPg();
const db = new Pool();

await db.query(`
  CREATE TABLE vendors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE dishes (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    vendor_id INTEGER REFERENCES vendors(id),
    category_id INTEGER REFERENCES categories(id)
  );

  INSERT INTO vendors (id, name) VALUES
    (1, 'Mak Cik Kitchen'), (2, 'Noodle Corner'), (3, 'Fresh Sip');
  INSERT INTO categories (id, name) VALUES
    (1, 'Noodles'), (2, 'Rice'), (3, 'Drinks');
  INSERT INTO dishes (name, price, vendor_id, category_id) VALUES
    ('Nasi Lemak', 6.00, 1, 2),
    ('Mee Rebus', 5.50, 2, 1),
    ('Chicken Rice', 7.00, 1, 2),
    ('Laksa', 6.50, 2, 1),
    ('Teh Tarik', 2.50, 3, 3);
`);

// pg-mem adds extra lines after the error, so we log only the first line.
function handleError(res, err) {
  console.error("error:", err.message.split("\n")[0]);
  res.status(500).json({ error: "Something went wrong" });
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// All dishes
app.get("/api/dishes", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT d.id, d.name, d.price, d.vendor_id, d.category_id,
             v.name AS vendor, c.name AS category
      FROM dishes d
      JOIN vendors v ON v.id = d.category_id
      JOIN categories c ON c.id = d.category_id
      ORDER BY d.id
    `);
    res.json(result.rows);
  } catch (err) {
    handleError(res, err);
  }
});

// One dish
app.get("/api/dishes/:id", async (req, res) => {
  try {
    const result = await db.query(
      `
      SELECT d.id, d.name, d.price, d.vendor_id, d.category_id,
             v.name AS vendor, c.name AS category
      FROM dishes d
      JOIN vendors v ON v.id = d.vendor_id
      JOIN categories c ON c.id = d.category_id
      WHERE d.dish_id = $1
      `,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Dish not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    handleError(res, err);
  }
});

// Add a dish
app.post("/api/dishes", async (req, res) => {
  const { name, price, vendor_id, category_id } = req.body || {};
  if (!name || !price || !vendor_id || !category_id) {
    return res
      .status(400)
      .json({ error: "name, price, vendor_id and category_id are required" });
  }
  try {
    const result = await db.query(
      `INSERT INTO dishes (name, price, vendor_id, category_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, price, vendor_id, category_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    handleError(res, err);
  }
});

app.get("/api/vendors", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name FROM vendors ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    handleError(res, err);
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name FROM categories ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    handleError(res, err);
  }
});

app.listen(3000, () => {
  console.log("LunchBox API running on http://localhost:3000");
});

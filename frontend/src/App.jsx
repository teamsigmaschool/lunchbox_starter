import { useEffect, useState } from "react";
import { getDishes, getDish, addDish, getVendors, getCategories } from "./api.jsx";

function formatPrice(price) {
  return `RM ${Number(price).toFixed(2)}`;
}

export default function App() {
  const [dishes, setDishes] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);

  const [dish, setDish] = useState(null);
  const [detailsMessage, setDetailsMessage] = useState("");

  const [form, setForm] = useState({ name: "", price: "", vendor_id: "", category_id: "" });
  const [formMessage, setFormMessage] = useState("");

  async function loadDishes() {
    const res = await getDishes();
    if (res.ok) {
      setDishes(await res.json());
    }
  }

  useEffect(() => {
    loadDishes();
    getVendors().then((res) => res.json()).then(setVendors);
    getCategories().then((res) => res.json()).then(setCategories);
  }, []);

  async function handleView(id) {
    setDish(null);
    setDetailsMessage("");
    const res = await getDish(id);
    if (!res.ok) {
      setDetailsMessage(`Could not load the dish (${res.status})`);
      return;
    }
    setDish(await res.json());
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormMessage("");
    const res = await addDish({
      name: form.name,
      price: Number(form.price),
      vendor_id: Number(form.vendor_id),
      category_id: Number(form.category_id),
    });
    if (!res.ok) {
      setFormMessage(`Could not add the dish (${res.status})`);
      return;
    }
    setFormMessage("Dish added!");
    setForm({ name: "", price: "", vendor_id: "", category_id: "" });
    loadDishes();
  }

  return (
    <div className="page">
      <h1>LunchBox</h1>

      <section>
        <h2>Today's dishes</h2>
        <ul className="dishes">
          {dishes.map((d) => (
            <li key={d.id}>
              <span className="name">{d.name}</span>
              <span>{formatPrice(d.price)}</span>
              <span>{d.vendor}</span>
              <span>{d.category}</span>
              <button onClick={() => handleView(d.id)}>View</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Dish details</h2>
        {detailsMessage && <p className="message error">{detailsMessage}</p>}
        {dish && (
          <dl className="details">
            <dt>Name</dt>
            <dd>{dish.name}</dd>
            <dt>Price</dt>
            <dd>{formatPrice(dish.price)}</dd>
            <dt>Vendor</dt>
            <dd>{dish.vendor}</dd>
            <dt>Category</dt>
            <dd>{dish.category}</dd>
          </dl>
        )}
        {!dish && !detailsMessage && <p className="hint">Click View on a dish.</p>}
      </section>

      <section>
        <h2>Add a dish</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
          <label>
            Price (RM)
            <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} />
          </label>
          <label>
            Vendor
            <select name="vendor_id" value={form.vendor_id} onChange={handleChange}>
              <option value="">Choose a vendor</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select name="category_id" value={form.category_id} onChange={handleChange}>
              <option value="">Choose a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <button type="submit">Add dish</button>
        </form>
        {formMessage && (
          <p className={formMessage === "Dish added!" ? "message success" : "message error"}>
            {formMessage}
          </p>
        )}
      </section>
    </div>
  );
}

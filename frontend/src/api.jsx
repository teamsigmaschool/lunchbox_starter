const API_URL = "http://localhost:3000/api";

// Each function returns the fetch response, so the page can read res.ok and res.status.
export function getDishes() {
  return fetch(`${API_URL}/dishes`);
}

export function getDish(id) {
  return fetch(`${API_URL}/dishes/${id}`);
}

export function addDish(dish) {
  return fetch(`${API_URL}/dishes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dish),
  });
}

export function getVendors() {
  return fetch(`${API_URL}/vendors`);
}

export function getCategories() {
  return fetch(`${API_URL}/categories`);
}

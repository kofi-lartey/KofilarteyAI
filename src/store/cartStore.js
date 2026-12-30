const API_BASE =
  import.meta.env.VITE_CART_API_BASE ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:7564/api/v1/cart";

function mapItems(items = []) {
  return items.map((item) => ({
    ...item,
    id: item._id ? item._id.toString() : item.id,
  }));
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`Cart request failed: ${res.status}`);
  }

  return res.json();
}

let listeners = [];
function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((f) => f !== fn);
  };
}

export async function loadCart() {
  const { data } = await request("/");
  return mapItems(data.items);
}

export function cartCount(items = []) {
  return items.reduce((sum, i) => sum + Number(i.qty || 0), 0);
}

export function cartTotal(items = []) {
  return items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
}

export async function addToCart(item) {
  const { data } = await request("/items", {
    method: "POST",
    body: JSON.stringify({
      product: item.id,
      title: item.title,
      price: Number(item.price || 0),
      qty: Number(item.qty || 1),
      image: item.image || null,
    }),
  });
  notify();
  return mapItems(data.items);
}

export async function updateCartQty(id, qty) {
  const { data } = await request(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify({ qty }),
  });
  notify();
  return mapItems(data.items);
}

export async function removeFromCart(id) {
  const { data } = await request(`/items/${id}`, {
    method: "DELETE",
  });
  notify();
  return mapItems(data.items);
}

export async function clearCart() {
  await request("/", { method: "DELETE" });
  notify();
  return [];
}

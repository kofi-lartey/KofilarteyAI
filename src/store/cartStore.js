const KEY = 'kl_cart_v1';

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function write(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
  notify();
  return items;
}

let listeners = [];
function notify() {
  listeners.forEach((fn) => fn());
  try { window.dispatchEvent(new CustomEvent('kl:cart-updated')); } catch {}
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => { listeners = listeners.filter((f) => f !== fn); };
}

export async function loadCart() {
  return read();
}

export function cartCount(items = []) {
  return items.reduce((sum, i) => sum + Number(i.qty || 0), 0);
}

export function cartTotal(items = []) {
  return items.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 0), 0);
}

export async function addToCart(item) {
  const items = read();
  const id = item.id || item.product || item.productId;
  const idx = items.findIndex((i) => i.id === id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], qty: Math.min(99, Number(items[idx].qty || 0) + Number(item.qty || 1)) };
  } else {
    items.push({
      id,
      product: id,
      title: item.title || 'Product',
      price: Number(item.price || 0),
      qty: Math.max(1, Number(item.qty || 1)),
      image: item.image || null,
      slug: item.slug || '',
      type: item.type || '',
      handle: item.handle || '',
      subtitle: item.subtitle || '',
    });
  }
  return write(items);
}

export async function updateCartQty(id, qty) {
  const next = Math.max(1, Math.min(99, Number(qty || 1)));
  const items = read().map((i) => (i.id === id ? { ...i, qty: next } : i));
  return write(items);
}

export async function removeFromCart(id) {
  const items = read().filter((i) => i.id !== id);
  return write(items);
}

export async function clearCart() {
  return write([]);
}

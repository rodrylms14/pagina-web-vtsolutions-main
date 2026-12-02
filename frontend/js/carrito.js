document.addEventListener("DOMContentLoaded", async () => {
  const tbody = document.getElementById("cart-tbody"),
    message = document.getElementById("cart-message"),
    user = Store.user();
  if (!user) {
    tbody.innerHTML =
      '<tr><td colspan="4">Debes <a href="Login.html">iniciar sesión</a> para ver tu carrito.</td></tr>';
    return;
  }
  const id = user.id || user._id;
  let busy = false;
  async function load() {
    const cart = await Store.cart(id);
    Store.sync(cart);
    const items = cart?.products || [];
    tbody.innerHTML =
      items
        .map(
          ({ product: p, quantity: q }) =>
            `<tr data-product="${p._id}"><td><span>${Store.escape(p.name)}</span> <button type="button" data-remove="${p._id}">Eliminar</button></td><td><input aria-label="Cantidad de ${Store.escape(p.name)}" type="number" min="1" step="1" value="${q}" data-quantity="${p._id}"></td><td>$${Number(p.price).toFixed(2)}</td><td data-subtotal>$${(p.price * q).toFixed(2)}</td></tr>`,
        )
        .join("") || '<tr><td colspan="4">Tu carrito está vacío.</td></tr>';
    document.getElementById("cart-count").textContent =
      `${items.length} artículo${items.length === 1 ? "" : "s"}`;
    document.getElementById("cart-total").textContent =
      "$" +
      items.reduce((s, i) => s + i.product.price * i.quantity, 0).toFixed(2);
    document.getElementById("cart-summary").innerHTML = items
      .map(
        (i) =>
          `<li class="list-group-item">${Store.escape(i.product.name)}: $${(i.product.price * i.quantity).toFixed(2)}</li>`,
      )
      .join("");
    const checkout = document.getElementById("checkout-btn");
    checkout.classList.toggle("disabled", !items.length);
    checkout.setAttribute("aria-disabled", String(!items.length));
  }
  async function mutate(route, options) {
    if (busy) return;
    busy = true;
    try {
      await Store.request(route, options);
      await load();
      message.textContent = "Carrito actualizado correctamente";
    } catch (e) {
      message.textContent = e.message;
    } finally {
      busy = false;
    }
  }
  tbody.addEventListener("click", (e) => {
    const b = e.target.closest("[data-remove]");
    if (b) mutate(`/cart/${id}/item/${b.dataset.remove}`, { method: "DELETE" });
  });
  tbody.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-quantity]");
    if (!input) return;
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1) {
      message.textContent =
        "La cantidad debe ser un número entero mayor o igual a 1";
      try {
        await load();
      } catch (e) {
        message.textContent = e.message;
      }
      return;
    }
    await mutate(`/cart/${id}/item/${input.dataset.quantity}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
  });
  try {
    await load();
  } catch (e) {
    message.textContent = e.message;
  }
});

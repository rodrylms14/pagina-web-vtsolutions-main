document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("productosContainer"),
    message = document.getElementById("catalog-message");
  try {
    const products = await Store.request("/products");
    container.innerHTML =
      products
        .map(
          (p) =>
            `<div class="col-md-4"><div class="card"><div class="card-body"><h2 class="h5">${Store.escape(p.name)}</h2><p>${Store.escape(p.description || "")}</p><p>$${Number(p.price).toFixed(2)}</p><button class="btn btn-primary" data-product="${p._id}">Agregar al carrito</button></div></div></div>`,
        )
        .join("") || "<p>No hay productos disponibles</p>";
    container.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-product]");
      if (!button || button.disabled) return;
      const user = Store.user();
      if (!user) {
        location.href = "Login.html";
        return;
      }
      button.disabled = true;
      try {
        const id = user.id || user._id,
          cart = await Store.cart(id);
        const items = (cart?.products || []).map((i) => ({
          product: i.product._id,
          quantity: i.quantity,
        }));
        const item = items.find((i) => i.product === button.dataset.product);
        if (item) item.quantity++;
        else items.push({ product: button.dataset.product, quantity: 1 });
        await Store.request(cart ? `/cart/${cart._id}` : "/cart", {
          method: cart ? "PUT" : "POST",
          body: JSON.stringify({ user: id, products: items }),
        });
        Store.sync(await Store.cart(id));
        message.textContent = "Producto agregado al carrito";
      } catch (e) {
        message.textContent = e.message;
      } finally {
        button.disabled = false;
      }
    });
  } catch (e) {
    container.textContent = e.message;
  }
});

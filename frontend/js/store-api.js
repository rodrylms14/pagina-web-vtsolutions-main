window.Store = {
  user() {
    try {
      return JSON.parse(localStorage.getItem("usuario"));
    } catch {
      return null;
    }
  },
  async request(route, options = {}) {
    const response = await fetch(
      (window.VT_API_BASE || "http://localhost:4000/api") + route,
      {
        ...options,
        headers: { "Content-Type": "application/json", ...options.headers },
      },
    );
    const body = await response.json();
    if (!response.ok) {
      const e = new Error(body.message || "Error de conexión");
      e.status = response.status;
      throw e;
    }
    return body.data;
  },
  async cart(id) {
    try {
      return await this.request(`/cart/${id}`);
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  },
  sync(cart) {
    localStorage.setItem(
      "carrito",
      JSON.stringify(
        (cart?.products || []).map((i) => ({
          id: i.product._id,
          name: i.product.name,
          price: i.product.price,
          image: i.product.image,
          quantity: i.quantity,
        })),
      ),
    );
  },
  escape(value) {
    const el = document.createElement("span");
    el.textContent = String(value);
    return el.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  },
};

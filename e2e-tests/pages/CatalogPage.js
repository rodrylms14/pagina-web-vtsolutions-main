const { registrarCobertura } = require("../../e2e/support/cobertura");

class CatalogPage {
  constructor(page) {
    this.page = page;
    this.message = page.locator("#catalogo-estado");
    this.cartLink = page.getByRole("link", { name: "Carrito", exact: true });
  }
  card(name) {
    return this.page
      .locator("#productosContainer .card")
      .filter({ has: this.page.getByRole("heading", { name, exact: true }) });
  }
  async add(name) {
    await this.card(name)
      .getByRole("button", { name: "Agregar al carrito" })
      .click();
  }
  async openCart() {
    await registrarCobertura(this.page);
    await this.cartLink.click();
    await this.page.waitForURL("**/carrito.html");
  }
}
module.exports = { CatalogPage };

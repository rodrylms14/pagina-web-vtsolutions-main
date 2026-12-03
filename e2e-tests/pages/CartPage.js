const { registrarCobertura } = require("../../e2e/support/cobertura");

class CartPage {
  constructor(page) {
    this.page = page;
    this.total = page.locator("#cart-total");
    this.message = page.locator("#carrito-estado");
    this.empty = page.getByText("Tu carrito está vacío", { exact: true });
    this.checkout = page.locator("#checkout-btn");
  }
  row(name) {
    return this.page
      .locator("#cart-tbody tr")
      .filter({ has: this.page.getByText(name, { exact: true }) });
  }
  quantity(name) {
    return this.row(name).getByRole("spinbutton");
  }
  subtotal(name) {
    return this.row(name).locator("[data-subtotal]");
  }
  async changeQuantity(name, value) {
    await this.quantity(name).fill(String(value));
    await this.quantity(name).press("Tab");
  }
  async remove(name) {
    await this.row(name).getByRole("button", { name: "Eliminar" }).click();
  }
  async reload() {
    await registrarCobertura(this.page);
    await this.page.reload();
  }
}
module.exports = { CartPage };

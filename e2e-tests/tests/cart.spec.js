const { test, expect, data } = require("../utils/fixtures");
const money = (q) => "$" + (data.product.price * q).toFixed(2);
async function addAndOpen({ product, catalog, cart }) {
  await catalog.add(product.name);
  await expect(catalog.message).toHaveText("Producto agregado al carrito");
  await catalog.openCart();
  await expect(cart.quantity(product.name)).toHaveValue(
    String(data.initialQuantity),
  );
}
test("P3-E2E-01 Agregar producto y navegar al carrito", async ({
  scenario: s,
}) => {
  await addAndOpen(s);
  await expect(s.cart.row(s.product.name)).toBeVisible();
  await expect(s.cart.subtotal(s.product.name)).toHaveText(
    money(data.initialQuantity),
  );
  await expect(s.cart.total).toHaveText(money(data.initialQuantity));
});
test("P3-E2E-02 Cambiar cantidad y recalcular subtotal y total", async ({
  scenario: s,
}) => {
  await addAndOpen(s);
  await s.cart.changeQuantity(s.product.name, data.updatedQuantity);
  await expect(s.cart.message).toHaveText("Carrito actualizado correctamente");
  await expect(s.cart.quantity(s.product.name)).toHaveValue(
    String(data.updatedQuantity),
  );
  await expect(s.cart.subtotal(s.product.name)).toHaveText(
    money(data.updatedQuantity),
  );
  await expect(s.cart.total).toHaveText(money(data.updatedQuantity));
});
test("P3-E2E-03 Eliminar producto y persistir carrito vacío", async ({
  scenario: s,
}) => {
  await addAndOpen(s);
  await s.cart.remove(s.product.name);
  await expect(s.cart.empty).toBeVisible();
  await expect(s.cart.row(s.product.name)).toHaveCount(0);
  await expect(s.cart.total).toHaveText("$0.00");
  await expect(s.cart.checkout).toHaveAttribute("aria-disabled", "true");
  await s.cart.reload();
  await expect(s.cart.empty).toBeVisible();
});
test("P3-E2E-04 Conservar producto y cantidad al recargar", async ({
  scenario: s,
  request,
}) => {
  await addAndOpen(s);
  await s.cart.changeQuantity(s.product.name, data.updatedQuantity);
  await expect(s.cart.message).toHaveText("Carrito actualizado correctamente");
  await s.cart.reload();
  await expect(s.cart.quantity(s.product.name)).toHaveValue(
    String(data.updatedQuantity),
  );
  await expect(s.cart.total).toHaveText(money(data.updatedQuantity));
  const response = await request.get(`/api/cart/${s.user.id}`);
  expect(response.status()).toBe(200);
  expect((await response.json()).data.products[0].quantity).toBe(
    data.updatedQuantity,
  );
});
test("P3-E2E-05 Rechazar cantidades cero, negativas y decimales", async ({
  scenario: s,
  request,
}) => {
  await addAndOpen(s);
  for (const value of data.invalidQuantities) {
    await test.step("Cantidad inválida: " + value, async () => {
      await s.cart.changeQuantity(s.product.name, value);
      await expect(s.cart.message).toHaveText(
        "La cantidad debe ser un número entero mayor o igual a 1",
      );
      await expect(s.cart.quantity(s.product.name)).toHaveValue(
        String(data.initialQuantity),
      );
      await expect(s.cart.total).toHaveText(money(data.initialQuantity));
      const response = await request.get(`/api/cart/${s.user.id}`);
      expect(response.status()).toBe(200);
      expect((await response.json()).data.products[0].quantity).toBe(
        data.initialQuantity,
      );
    });
  }
  await s.cart.reload();
  await expect(s.cart.quantity(s.product.name)).toHaveValue(
    String(data.initialQuantity),
  );
});

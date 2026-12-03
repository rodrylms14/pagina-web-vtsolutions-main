const { test: base, expect } = require("@playwright/test"),
  { randomUUID } = require("node:crypto");
const data = require("../data/cart.json"),
  { conCobertura } = require("../../e2e/support/cobertura"),
  { LoginPage } = require("../pages/LoginPage"),
  { CatalogPage } = require("../pages/CatalogPage"),
  { CartPage } = require("../pages/CartPage");
const test = base.extend({
  page: async ({ page }, use) => conCobertura(page, use),
  scenario: async ({ request, page }, use) => {
    const suffix = randomUUID();
    async function create(url, body) {
      const response = await request.post(url, { data: body });
      expect(response.status()).toBe(201);
      const json = await response.json();
      expect(json.ok).toBe(true);
      return json.data;
    }
    const email = `p3_${suffix}@example.com`,
      user = await create("/api/auth/register", {
        name: "P3 E2E",
        email,
        password: data.password,
      });
    const category = await create("/api/categories", { name: "P3 " + suffix });
    const product = await create("/api/products", {
      ...data.product,
      name: data.product.name + " " + suffix,
      category: category._id,
    });
    try {
      await new LoginPage(page).login(email, data.password);
      await use({
        user,
        product,
        catalog: new CatalogPage(page),
        cart: new CartPage(page),
      });
    } finally {
      const response = await request.get(`/api/cart/${user.id}`);
      if (response.ok()) {
        const body = await response.json();
        expect(
          (await request.delete(`/api/cart/${body.data._id}`)).status(),
        ).toBe(200);
      } else expect(response.status()).toBe(404);
      expect(
        (await request.delete(`/api/products/${product._id}`)).status(),
      ).toBe(200);
      expect(
        (await request.delete(`/api/categories/${category._id}`)).status(),
      ).toBe(200);
    }
  },
});
test.afterEach(async ({ page }, info) => {
  await info.attach("pantalla-final", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
});
module.exports = { test, expect, data };

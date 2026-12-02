class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.locator("#email");
    this.password = page.locator("#password");
    this.submit = page.locator('#loginForm button[type="submit"]');
  }
  async login(email, password) {
    await this.page.goto("/Login.html");
    await this.email.fill(email);
    await this.password.fill(password);
    this.page.once("dialog", (dialog) => dialog.accept());
    await this.submit.click();
    await this.page.waitForURL("**/catalogo.html");
  }
}
module.exports = { LoginPage };

const { registrarCobertura } = require('../support/cobertura');

class CheckoutPage {
    constructor(page) {
        this.page = page;
        this.confirmar = page.getByRole('button', { name: 'Confirmar pedido' });
        this.login = page.getByRole('link', { name: 'Iniciar sesión' });
        this.estado = page.locator('#checkout-estado');
        this.orden = page.locator('#numero-orden');
        this.total = page.locator('#checkout-total');
    }

    async abrir() {
        await this.page.goto('/checkout.html');
    }

    async volverAlCarrito() {
        await registrarCobertura(this.page);
        await this.page.getByRole('link', { name: 'Volver al carrito' }).click();
    }
}

module.exports = CheckoutPage;

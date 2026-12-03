class CarritoPage {
    constructor(page) {
        this.page = page;
        this.total = page.locator('#cart-total');
        this.estado = page.locator('#carrito-estado');
        this.checkout = page.getByRole('link', { name: 'Ir al checkout' });
    }

    fila(producto) {
        return this.page.getByRole('row').filter({
            has: this.page.getByRole('cell', { name: producto, exact: true })
        });
    }

    async eliminar(producto) {
        await this.page.getByRole('button', { name: 'Eliminar ' + producto, exact: true }).click();
    }
}

module.exports = CarritoPage;

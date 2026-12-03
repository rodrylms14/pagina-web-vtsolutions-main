const { registrarCobertura } = require('../support/cobertura');

class DetallePage {
    constructor(page) {
        this.page = page;
        this.nombre = page.getByRole('heading', { level: 1 });
        this.categoria = page.locator('#detalle-categoria');
        this.descripcion = page.locator('#detalle-descripcion');
        this.precio = page.locator('#detalle-precio');
        this.cantidad = page.getByRole('spinbutton', { name: 'Cantidad' });
        this.agregar = page.getByRole('button', { name: 'Agregar al carrito' });
        this.estado = page.locator('#detalle-estado');
    }

    async abrir(id) {
        await this.page.goto('/detalle.html?id=' + encodeURIComponent(id));
    }

    async agregarUnidades(cantidad) {
        await this.cantidad.fill(String(cantidad));
        await this.agregar.click();
    }

    async irAlCarrito() {
        await registrarCobertura(this.page);
        await this.page.getByRole('link', { name: 'Carrito', exact: true }).click();
    }
}

module.exports = DetallePage;

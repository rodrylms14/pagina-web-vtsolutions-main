const { registrarCobertura } = require('../support/cobertura');

class CatalogoPage {
    constructor(page) {
        this.page = page;
        this.buscador = page.getByRole('searchbox', { name: 'Buscar producto' });
        this.resultados = page.locator('#productosContainer').getByRole('heading');
        this.estado = page.locator('#catalogo-estado');
    }

    async abrir() {
        await this.page.goto('/catalogo.html');
        await this.resultados.first().waitFor();
    }

    async buscar(criterio) {
        await this.buscador.fill(criterio);
        await this.page.getByRole('button', { name: 'Buscar', exact: true }).click();
    }

    async verDetalle(producto) {
        await registrarCobertura(this.page);
        await this.page.getByRole('link', { name: 'Ver detalle de ' + producto, exact: true }).click();
    }
}

module.exports = CatalogoPage;

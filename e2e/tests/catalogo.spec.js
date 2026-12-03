const { test, expect } = require('../support/fixtures');
const CatalogoPage = require('../pages/CatalogoPage');
const DetallePage = require('../pages/DetallePage');
const datos = require('../data/tienda.json');

// El mismo flujo se verifica con tres productos reales de dos categorías.
for (const producto of datos.productos) {
    test('Muestra el detalle de ' + producto.name, async ({ page }) => {
        const catalogo = new CatalogoPage(page);
        const detalle = new DetallePage(page);
        await catalogo.abrir();
        await catalogo.verDetalle(producto.name);

        await expect(page).toHaveURL(/\/detalle\.html\?id=/);
        expect(new URL(page.url()).searchParams.get('id')).toBe(producto._id);
        await expect(detalle.nombre).toHaveText(producto.name);
        await expect(detalle.categoria).toHaveText(producto.categoria);
        await expect(detalle.descripcion).toHaveText(producto.description);
        await expect(detalle.precio).toHaveText(producto.importeVisible);
    });
}

for (const { criterio, coincidencias } of datos.busquedas) {
    test('Filtra el catálogo por ' + criterio.trim(), async ({ page }) => {
        const catalogo = new CatalogoPage(page);
        await catalogo.abrir();
        await catalogo.buscar(criterio);

        await expect(catalogo.resultados).toHaveCount(coincidencias.length);
        for (const nombre of coincidencias) {
            await expect(catalogo.resultados.filter({ hasText: nombre })).toHaveText(nombre);
        }
    });
}

test('Muestra un mensaje al buscar sin resultados', async ({ page }) => {
    const catalogo = new CatalogoPage(page);
    await catalogo.abrir();
    await catalogo.buscar(datos.busquedaSinResultados);

    await expect(catalogo.estado).toHaveText('No se encontraron productos');
    await expect(catalogo.resultados).toHaveCount(0);
});

test('Un producto inexistente no tiene opción de compra', async ({ page }) => {
    const detalle = new DetallePage(page);
    await detalle.abrir(datos.idInexistente);

    await expect(detalle.estado).toHaveText('Producto no encontrado');
    await expect(detalle.agregar).toBeHidden();
});

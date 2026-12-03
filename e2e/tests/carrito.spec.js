const { test, expect } = require('../support/fixtures');
const DetallePage = require('../pages/DetallePage');
const CarritoPage = require('../pages/CarritoPage');
const datos = require('../data/tienda.json');

const [, auriculares, altavoz] = datos.productos;

for (const cantidad of datos.cantidadesInvalidas) {
    test('Rechaza agregar ' + cantidad + ' unidades', async ({ page }, testInfo) => {
        const detalle = new DetallePage(page);
        const carrito = new CarritoPage(page);
        await detalle.abrir(auriculares._id);
        await detalle.agregarUnidades(cantidad);
        await expect(detalle.estado).toHaveText('Elige una cantidad entre 1 y 15 unidades por producto');
        if (cantidad === 0) {
            await testInfo.attach('cantidad-invalida', {
                body: await page.screenshot({ fullPage: true }),
                contentType: 'image/png'
            });
        }

        await detalle.irAlCarrito();
        await expect(carrito.estado).toHaveText('Tu carrito está vacío');
        await expect(carrito.checkout).toBeHidden();
    });
}

test('Conserva el producto y total del carrito después de recargar', async ({ page }) => {
    const detalle = new DetallePage(page);
    const carrito = new CarritoPage(page);
    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(2);
    await expect(detalle.estado).toHaveText('Producto agregado al carrito');
    await detalle.irAlCarrito();
    await expect(page).toHaveURL(/\/carrito\.html$/);

    // La recarga comprueba persistencia mediante la UI y un nuevo render.
    await page.reload();
    await expect(carrito.fila(auriculares.name).getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(carrito.total).toHaveText('$79.90');
});

test('Acumula unidades del mismo producto en una fila', async ({ page }) => {
    const detalle = new DetallePage(page);
    const carrito = new CarritoPage(page);
    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(1);
    await detalle.agregarUnidades(2);
    await detalle.irAlCarrito();

    const fila = carrito.fila(auriculares.name);
    await expect(fila).toHaveCount(1);
    await expect(fila.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(carrito.total).toHaveText('$119.85');
});

test('Eliminar un producto conserva el otro y actualiza el total', async ({ page }) => {
    const detalle = new DetallePage(page);
    const carrito = new CarritoPage(page);
    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(1);
    await detalle.abrir(altavoz._id);
    await detalle.agregarUnidades(2);
    await detalle.irAlCarrito();
    await expect(carrito.total).toHaveText('$90.95');
    await carrito.eliminar(auriculares.name);
    await expect(carrito.estado).toHaveText('Producto eliminado del carrito');

    await page.reload();
    await expect(carrito.fila(auriculares.name)).toHaveCount(0);
    await expect(carrito.fila(altavoz.name)).toBeVisible();
    await expect(carrito.total).toHaveText('$51.00');
});

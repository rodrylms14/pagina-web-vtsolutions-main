const { randomUUID } = require('node:crypto');
const { test, expect } = require('../support/fixtures');
const { conectar, mongoose } = require('../support/database');
const Order = require('../../backend/src/models/Order');
const User = require('../../backend/src/models/User');
const DetallePage = require('../pages/DetallePage');
const CarritoPage = require('../pages/CarritoPage');
const CheckoutPage = require('../pages/CheckoutPage');
const LoginPage = require('../pages/LoginPage');
const RegistroPage = require('../pages/RegistroPage');
const { productos: [, auriculares] } = require('../data/tienda.json');

test('El visitante llega al checkout y recibe la indicación de iniciar sesión', async ({ page }) => {
    const detalle = new DetallePage(page);
    const carrito = new CarritoPage(page);
    const checkout = new CheckoutPage(page);
    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(1);
    await detalle.irAlCarrito();
    await carrito.checkout.click();

    await expect(checkout.estado).toHaveText('Debes iniciar sesión para confirmar tu pedido');
    await expect(checkout.confirmar).toBeHidden();
    await checkout.login.click();
    await expect(page).toHaveURL(/\/Login\.html$/);
});

test('El usuario autenticado no puede confirmar un carrito vacío', async ({ page, comprador }) => {
    const login = new LoginPage(page);
    const checkout = new CheckoutPage(page);
    expect(await login.iniciarSesion(comprador)).toBe('Inicio de sesión correcto');
    await expect(page).toHaveURL(/\/catalogo\.html$/);
    await checkout.abrir();

    await expect(checkout.estado).toHaveText('El carrito está vacío');
    await expect(checkout.confirmar).toBeHidden();
});

test('Al iniciar sesión se suman las unidades del visitante al carrito existente', async ({ page, request, comprador }) => {
    const creado = await request.post('/api/cart', {
        data: { user: comprador.id, products: [{ product: auriculares._id, quantity: 1 }] }
    });
    expect(creado.status()).toBe(201);

    const detalle = new DetallePage(page);
    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(2);
    await expect(detalle.estado).toHaveText('Producto agregado al carrito');
    expect(await new LoginPage(page).iniciarSesion(comprador)).toBe('Inicio de sesión correcto');
    await expect(page).toHaveURL(/\/catalogo\.html$/);

    await page.getByRole('link', { name: 'Carrito', exact: true }).click();
    const carrito = new CarritoPage(page);
    await expect(carrito.fila(auriculares.name).getByRole('spinbutton')).toHaveValue('3');
    await expect(carrito.total).toHaveText('$119.85');
    const guardado = await request.get('/api/cart/' + comprador.id);
    expect(guardado.status()).toBe(200);
    expect((await guardado.json()).data.products[0].quantity).toBe(3);
});

test('Un cambio en otra pestaña exige revisar el total antes de confirmar', async ({ page, request, comprador }) => {
    const creado = await request.post('/api/cart', {
        data: { user: comprador.id, products: [{ product: auriculares._id, quantity: 1 }] }
    });
    expect(creado.status()).toBe(201);

    expect(await new LoginPage(page).iniciarSesion(comprador)).toBe('Inicio de sesión correcto');
    await expect(page).toHaveURL(/\/catalogo\.html$/);
    const checkout = new CheckoutPage(page);
    await checkout.abrir();
    await expect(checkout.total).toHaveText('$39.95');

    const actualizado = await request.put(`/api/cart/${comprador.id}/item/${auriculares._id}`, { data: { quantity: 2 } });
    expect(actualizado.status()).toBe(200);
    await checkout.confirmar.click();
    await expect(checkout.estado).toHaveText('El carrito cambió. Recargá la página para revisar el nuevo total');
    const sinPedido = await request.get('/api/orders/' + comprador.id);
    expect(sinPedido.status()).toBe(404);

    await page.reload();
    await expect(checkout.total).toHaveText('$79.90');
    await checkout.confirmar.click();
    await expect(checkout.estado).toHaveText('Pedido registrado correctamente');
});

test('Registra al comprador, confirma el pedido, persiste la orden y vacía el carrito', async ({ page, request }, testInfo) => {
    const comprador = { name: 'Comprador E2E', email: randomUUID() + '@demo.test', password: 'SoloPrueba123' };
    const registro = new RegistroPage(page);
    const login = new LoginPage(page);
    const detalle = new DetallePage(page);
    const carrito = new CarritoPage(page);
    const checkout = new CheckoutPage(page);

    await detalle.abrir(auriculares._id);
    await detalle.agregarUnidades(2);
    await registro.abrirDesdeLogin();
    await expect(page).toHaveURL(/\/Registro\.html$/);
    expect(await registro.registrarUsuario(comprador)).toBe('Usuario registrado correctamente');
    await expect(page).toHaveURL(/\/Login\.html$/);
    expect(await login.iniciarSesion(comprador)).toBe('Inicio de sesión correcto');
    await expect(page).toHaveURL(/\/catalogo\.html$/);
    await page.getByRole('link', { name: 'Carrito', exact: true }).click();
    await expect(carrito.fila(auriculares.name)).toBeVisible();
    await carrito.checkout.click();
    await expect(checkout.total).toHaveText('$79.90');
    await checkout.confirmar.click();

    await expect(checkout.estado).toHaveText('Pedido registrado correctamente');
    await expect(checkout.orden).toHaveText(/^[a-f0-9]{24}$/);
    await expect(checkout.total).toHaveText('$79.90');
    await testInfo.attach('pedido-confirmado', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });

    // Además de la confirmación visible, comprobamos la orden escrita en la base temporal.
    await conectar();
    try {
        const orden = await Order.findById(await checkout.orden.innerText()).lean();
        const usuario = await User.findOne({ email: comprador.email }).select('_id').lean();
        expect(orden.user.toString()).toBe(usuario._id.toString());
        expect(orden.total).toBe(79.90);
        expect(orden.status).toBe('pendiente');
        expect(orden.products).toHaveLength(1);
        expect(orden.products[0].product.toString()).toBe(auriculares._id);
        expect(orden.products[0].quantity).toBe(2);

        // Repetir una confirmación después de perder la respuesta conserva la misma orden.
        const reintento = await request.post('/api/orders', {
            data: { user: usuario._id.toString(), cartId: orden._id.toString() }
        });
        expect(reintento.status()).toBe(200);
        expect((await reintento.json()).data._id).toBe(orden._id.toString());
        expect(await Order.countDocuments({ user: usuario._id })).toBe(1);
        const carritoPersistido = await request.get('/api/cart/' + usuario._id);
        expect(carritoPersistido.status()).toBe(404);
    } finally {
        await mongoose.disconnect();
    }

    await checkout.volverAlCarrito();
    await expect(carrito.estado).toHaveText('Tu carrito está vacío');
});

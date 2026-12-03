document.addEventListener('DOMContentLoaded', async () => {
    const { consultar, usuario, idCuenta, carritoCuenta, productosDelCarrito, precio, total } = tienda;
    const confirmar = document.getElementById('btnConfirmarCompra');
    const estado = document.getElementById('checkout-estado');
    const resumen = document.getElementById('checkout-resumen');
    const importe = document.getElementById('checkout-total');
    const comprador = usuario();

    if (!comprador) {
        estado.textContent = 'Debes iniciar sesión para confirmar tu pedido';
        document.getElementById('checkout-login').hidden = false;
        return;
    }

    let carrito;
    try {
        carrito = await carritoCuenta(comprador);
    } catch (error) {
        estado.textContent = error.message;
        return;
    }
    const productos = productosDelCarrito(carrito);
    if (!productos.length) {
        estado.textContent = 'El carrito está vacío';
        return;
    }

    importe.textContent = precio(total(productos));
    resumen.hidden = confirmar.hidden = false;

    confirmar.addEventListener('click', async () => {
        confirmar.disabled = true;
        estado.textContent = 'Confirmando pedido…';
        try {
            const orden = await consultar('/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user: idCuenta(comprador),
                    cartId: carrito._id,
                    cartVersion: carrito.__v
                })
            });

            document.getElementById('numero-orden').textContent = orden._id;
            importe.textContent = precio(orden.total);
            document.getElementById('checkout-orden').hidden = false;
            confirmar.hidden = true;
            estado.textContent = 'Pedido registrado correctamente';
        } catch (error) {
            estado.textContent = error.status ? error.message : 'No se pudo confirmar el pedido con el servidor';
            confirmar.disabled = false;
        }
    });
});

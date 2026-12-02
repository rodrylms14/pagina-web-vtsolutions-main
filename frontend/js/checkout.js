document.addEventListener('DOMContentLoaded', () => {
    const { consultar, usuario, leerCarrito, guardarCarrito, precio, total } = tienda;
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

    const productos = leerCarrito();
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
                    user: comprador.id,
                    products: productos.map(item => ({ product: item.id, quantity: item.quantity })),
                    total: total(productos)
                })
            });

            // Solo se vacía el carrito después de que el servidor guarda la orden.
            guardarCarrito([]);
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

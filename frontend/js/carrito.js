document.addEventListener('DOMContentLoaded', () => {
    const { usuario, leerCarrito, cambiarCantidad, quitarDelCarrito, precio, total, crearElemento } = tienda;
    const tabla = document.getElementById('carrito-productos');
    const filas = document.getElementById('cart-tbody');
    const estado = document.getElementById('carrito-estado');
    const checkout = document.getElementById('checkout-btn');

    async function mostrar(mensaje = '') {
        const productos = await leerCarrito();
        tabla.hidden = checkout.hidden = productos.length === 0;
        checkout.setAttribute('aria-disabled', String(checkout.hidden));
        estado.textContent = productos.length ? mensaje : 'Tu carrito está vacío';
        document.getElementById('cart-total').textContent = precio(total(productos));

        filas.replaceChildren(...productos.map(producto => {
            const fila = document.createElement('tr');
            const acciones = document.createElement('td');
            const quitar = crearElemento('button', 'Eliminar', 'btn btn-outline-danger btn-sm');
            quitar.type = 'button';
            quitar.setAttribute('aria-label', 'Eliminar ' + producto.name);
            quitar.addEventListener('click', async () => {
                quitar.disabled = true;
                try {
                    await quitarDelCarrito(producto.id);
                    await mostrar('Producto eliminado del carrito');
                } catch (error) {
                    estado.textContent = error.message;
                    quitar.disabled = false;
                }
            });
            acciones.append(quitar);
            const cantidad = crearElemento('td', '');
            if (usuario()) {
                const campo = crearElemento('input', '', 'form-control form-control-sm');
                campo.type = 'number';
                campo.min = '1';
                campo.step = '1';
                campo.value = String(producto.quantity);
                campo.setAttribute('aria-label', 'Cantidad de ' + producto.name);
                campo.addEventListener('change', async () => {
                    const valor = campo.valueAsNumber;
                    if (!Number.isInteger(valor) || valor < 1) {
                        campo.value = String(producto.quantity);
                        estado.textContent = 'La cantidad debe ser un número entero mayor o igual a 1';
                        return;
                    }
                    campo.disabled = true;
                    try {
                        await cambiarCantidad(producto.id, valor);
                        await mostrar('Carrito actualizado correctamente');
                    } catch (error) {
                        estado.textContent = error.message;
                        campo.value = String(producto.quantity);
                        campo.disabled = false;
                    }
                });
                cantidad.append(campo);
            } else {
                cantidad.textContent = String(producto.quantity);
            }
            const subtotal = crearElemento('td', precio(total([producto])));
            subtotal.setAttribute('data-subtotal', '');
            fila.append(
                crearElemento('td', producto.name),
                cantidad,
                subtotal,
                acciones
            );
            return fila;
        }));
    }

    mostrar().catch(error => { estado.textContent = error.message; });
});

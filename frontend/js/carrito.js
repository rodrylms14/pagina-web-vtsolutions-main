document.addEventListener('DOMContentLoaded', () => {
    const { leerCarrito, guardarCarrito, precio, total, crearElemento } = tienda;
    const tabla = document.getElementById('carrito-productos');
    const filas = document.getElementById('cart-tbody');
    const estado = document.getElementById('carrito-estado');
    const checkout = document.getElementById('checkout-btn');

    function mostrar(mensaje = '') {
        const productos = leerCarrito();
        tabla.hidden = checkout.hidden = productos.length === 0;
        estado.textContent = productos.length ? mensaje : 'Tu carrito está vacío';
        document.getElementById('cart-total').textContent = precio(total(productos));

        filas.replaceChildren(...productos.map(producto => {
            const fila = document.createElement('tr');
            const acciones = document.createElement('td');
            const quitar = crearElemento('button', 'Eliminar', 'btn btn-outline-danger btn-sm');
            quitar.type = 'button';
            quitar.setAttribute('aria-label', 'Eliminar ' + producto.name);
            quitar.addEventListener('click', () => {
                guardarCarrito(leerCarrito().filter(item => item.id !== producto.id));
                mostrar('Producto eliminado del carrito');
            });
            acciones.append(quitar);
            fila.append(
                crearElemento('td', producto.name),
                crearElemento('td', String(producto.quantity)),
                crearElemento('td', precio(total([producto]))),
                acciones
            );
            return fila;
        }));
    }

    mostrar();
});

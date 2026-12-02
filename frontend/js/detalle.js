document.addEventListener('DOMContentLoaded', async () => {
    const { consultar, precio, leerCarrito, guardarCarrito } = tienda;
    const estado = document.getElementById('detalle-estado');
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id || !/^[a-f\d]{24}$/i.test(id)) {
        estado.textContent = 'Producto no encontrado';
        return;
    }

    try {
        const producto = await consultar('/products/' + id);
        const imagen = document.getElementById('detalle-imagen');
        imagen.hidden = !producto.image;
        if (producto.image) imagen.src = producto.image;
        imagen.alt = producto.name;
        document.getElementById('detalle-nombre').textContent = producto.name;
        document.getElementById('detalle-categoria').textContent = producto.category?.name || 'Sin categoría';
        document.getElementById('detalle-descripcion').textContent = producto.description || '';
        document.getElementById('detalle-precio').textContent = precio(producto.price);
        document.getElementById('detalle-producto').hidden = false;
        estado.textContent = '';

        const cantidad = document.getElementById('cantidad');
        document.getElementById('agregar-producto').addEventListener('submit', evento => {
            evento.preventDefault();
            const carrito = leerCarrito();
            const existente = carrito.find(item => item.id === producto._id);
            const unidades = cantidad.valueAsNumber;
            const acumuladas = (existente?.quantity || 0) + unidades;

            // El máximo aplica a todas las unidades del producto que quedan en el carrito.
            if (!cantidad.validity.valid || acumuladas > Number(cantidad.max)) {
                estado.textContent = 'Elige una cantidad entre 1 y 15 unidades por producto';
                cantidad.focus();
                return;
            }
            if (existente) {
                existente.quantity = acumuladas;
            } else {
                carrito.push({ id: producto._id, name: producto.name, price: producto.price, quantity: unidades });
            }
            guardarCarrito(carrito);
            estado.textContent = 'Producto agregado al carrito';
        });
    } catch (error) {
        estado.textContent = error.status === 404 ? 'Producto no encontrado' : 'No se pudo cargar el producto';
    }
});

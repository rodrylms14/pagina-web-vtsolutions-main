document.addEventListener('DOMContentLoaded', async () => {
    const { consultar, precio, agregarAlCarrito, avisoCantidad } = tienda;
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
        const formulario = document.getElementById('agregar-producto');
        const boton = formulario.querySelector('button[type="submit"]');
        formulario.addEventListener('submit', async evento => {
            evento.preventDefault();
            if (boton.disabled) return;
            if (!cantidad.validity.valid) {
                estado.textContent = avisoCantidad;
                cantidad.focus();
                return;
            }
            boton.disabled = true;
            try {
                await agregarAlCarrito(producto, cantidad.valueAsNumber);
                estado.textContent = 'Producto agregado al carrito';
            } catch (error) {
                estado.textContent = error.message;
                if (error.message === avisoCantidad) cantidad.focus();
            } finally {
                boton.disabled = false;
            }
        });
    } catch (error) {
        estado.textContent = error.status === 404 ? 'Producto no encontrado' : 'No se pudo cargar el producto';
    }
});

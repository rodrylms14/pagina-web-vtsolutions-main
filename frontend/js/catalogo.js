document.addEventListener('DOMContentLoaded', async () => {
    const { consultar, precio, crearElemento, agregarAlCarrito } = tienda;
    const contenedor = document.getElementById('productosContainer');
    const estado = document.getElementById('catalogo-estado');
    const buscador = document.getElementById('buscar');
    const formulario = document.getElementById('buscar-productos');

    function mostrar(productos) {
        estado.textContent = productos.length ? '' : 'No se encontraron productos';
        const tarjetas = productos.map(producto => {
            const columna = crearElemento('div', '', 'col-12 col-sm-6 col-md-4');
            const tarjeta = crearElemento('article', '', 'card h-100 shadow-sm');
            if (producto.image) {
                const imagen = crearElemento('img', '', 'card-img-top');
                imagen.src = producto.image;
                imagen.alt = producto.name;
                tarjeta.append(imagen);
            }
            const cuerpo = crearElemento('div', '', 'card-body');
            const enlace = crearElemento('a', 'Ver detalle', 'btn btn-primary');
            enlace.href = 'detalle.html?id=' + encodeURIComponent(producto._id);
            enlace.setAttribute('aria-label', 'Ver detalle de ' + producto.name);
            const agregar = crearElemento('button', 'Agregar al carrito', 'btn btn-outline-primary ms-2');
            agregar.type = 'button';
            agregar.addEventListener('click', async () => {
                agregar.disabled = true;
                try {
                    await agregarAlCarrito(producto, 1);
                    estado.textContent = 'Producto agregado al carrito';
                } catch (error) {
                    estado.textContent = error.message;
                } finally {
                    agregar.disabled = false;
                }
            });
            cuerpo.append(
                crearElemento('h2', producto.name, 'h5'),
                crearElemento('p', producto.description || ''),
                crearElemento('p', precio(producto.price), 'fw-bold'),
                enlace,
                agregar
            );
            tarjeta.append(cuerpo);
            columna.append(tarjeta);
            return columna;
        });
        contenedor.replaceChildren(...tarjetas);
    }

    try {
        const productos = await consultar('/products');
        const limite = Number(contenedor.dataset.limite) || productos.length;
        mostrar(productos.slice(0, limite));
        // La búsqueda usa el catálogo que devolvió el backend, incluido el nombre de la categoría.
        formulario?.addEventListener('submit', evento => {
            evento.preventDefault();
            const busqueda = buscador.value.trim().toLocaleLowerCase('es');
            mostrar(productos.filter(producto =>
                [producto.name, producto.description, producto.category?.name].some(valor =>
                    (valor || '').toLocaleLowerCase('es').includes(busqueda)
                )
            ));
        });
    } catch (error) {
        console.error(error);
        estado.textContent = 'No se pudieron cargar los productos';
    }
});

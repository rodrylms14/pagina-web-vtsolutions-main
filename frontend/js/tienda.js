(() => {
    async function consultar(ruta, opciones) {
        const respuesta = await fetch(`/api${ruta}`, opciones);
        const cuerpo = await respuesta.json();
        if (!respuesta.ok) {
            const error = new Error(cuerpo.message || 'No se pudo completar la solicitud');
            error.status = respuesta.status;
            throw error;
        }
        return cuerpo.data;
    }

    const usuario = () => JSON.parse(localStorage.getItem('usuario'));
    // Las compras de usuarios diferentes quedan en carritos separados en este navegador.
    function claveCarrito() {
        const cuenta = usuario();
        return cuenta ? `vt:carrito:${cuenta.id}` : 'carrito';
    }
    const leerCarrito = () => JSON.parse(localStorage.getItem(claveCarrito())) || [];
    const guardarCarrito = (productos) => localStorage.setItem(claveCarrito(), JSON.stringify(productos));

    function iniciarSesion(cuenta) {
        const carritoVisitante = JSON.parse(localStorage.getItem('carrito')) || [];
        localStorage.setItem('usuario', JSON.stringify(cuenta));
        const carrito = leerCarrito();
        // Después de ingresar, el visitante conserva la selección que ya había hecho.
        for (const producto of carritoVisitante) {
            const existente = carrito.find(item => item.id === producto.id);
            if (existente) {
                existente.quantity = Math.min(existente.quantity + producto.quantity, 15);
            } else {
                carrito.push(producto);
            }
        }
        guardarCarrito(carrito);
        localStorage.removeItem('carrito');
    }

    const precio = importe => `$${Number(importe).toFixed(2)}`;
    const total = productos => productos.reduce((suma, item) => suma + Math.round(item.price * 100) * item.quantity, 0) / 100;

    function crearElemento(etiqueta, texto, clases = '') {
        const elemento = document.createElement(etiqueta);
        elemento.textContent = texto;
        elemento.className = clases;
        return elemento;
    }

    document.querySelector('[data-cerrar-sesion]')?.addEventListener('click', () => {
        localStorage.removeItem('usuario');
    });

    window.tienda = { consultar, usuario, iniciarSesion, leerCarrito, guardarCarrito, precio, total, crearElemento };
})();

(() => {
    async function consultar(ruta, opciones) {
        const base = window.VT_API_BASE || '/api';
        const respuesta = await fetch(base + ruta, opciones);
        const cuerpo = await respuesta.json();
        if (!respuesta.ok) {
            const error = new Error(cuerpo.message || 'No se pudo completar la solicitud');
            error.status = respuesta.status;
            throw error;
        }
        return cuerpo.data;
    }

    function leerJSON(clave) {
        try {
            return JSON.parse(localStorage.getItem(clave));
        } catch {
            return null;
        }
    }
    const usuario = () => leerJSON('usuario');
    const idCuenta = cuenta => cuenta.id || cuenta._id;
    const claveTraslado = 'vt:traslado-carrito';
    const carritoVisitante = () => leerJSON('carrito') || [];

    async function carritoCuenta(cuenta) {
        try {
            return await consultar('/cart/' + idCuenta(cuenta));
        } catch (error) {
            if (error.status === 404) return null;
            throw error;
        }
    }

    const productosDelCarrito = carrito => (carrito?.products || [])
        .filter(item => item.product)
        .map(({ product, quantity }) => ({
            id: product._id, name: product.name, price: product.price,
            image: product.image, quantity
        }));

    async function leerCarrito() {
        const cuenta = usuario();
        return cuenta ? productosDelCarrito(await carritoCuenta(cuenta)) : carritoVisitante();
    }

    function guardarVisitante(productos) {
        localStorage.setItem('carrito', JSON.stringify(productos));
        localStorage.removeItem(claveTraslado);
    }

    function guardarCuenta(cuenta, carrito, productos, transferId) {
        return consultar(carrito ? '/cart/' + carrito._id : '/cart', {
            method: carrito ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user: idCuenta(cuenta),
                products: productos.map(({ id, quantity }) => ({ product: id, quantity })),
                version: carrito?.__v,
                transferId
            })
        });
    }

    async function iniciarSesion(cuenta) {
        const claveAnterior = `vt:carrito:${idCuenta(cuenta)}`;
        const anteriores = leerJSON(claveAnterior) || [];
        const visitante = carritoVisitante();
        if (anteriores.length || visitante.length) {
            const carrito = await carritoCuenta(cuenta);
            const trasladoPendiente = leerJSON(claveTraslado);
            const transferId = trasladoPendiente?.user === idCuenta(cuenta)
                ? trasladoPendiente.id : crypto.randomUUID().replaceAll('-', '').slice(0, 24);
            localStorage.setItem(claveTraslado, JSON.stringify({ user: idCuenta(cuenta), id: transferId }));
            if (carrito?.transferId !== transferId) {
                const productos = productosDelCarrito(carrito);
                for (const producto of [...anteriores, ...visitante]) {
                    const existente = productos.find(item => item.id === producto.id);
                    if (existente) {
                        existente.quantity = Math.max(existente.quantity, Math.min(existente.quantity + producto.quantity, 15));
                    }
                    else productos.push({ ...producto });
                }
                await guardarCuenta(cuenta, carrito, productos, transferId);
            }
            // Se conserva la selección local si falla el traslado.
            localStorage.removeItem(claveAnterior);
            localStorage.removeItem('carrito');
            localStorage.removeItem(claveTraslado);
        }
        localStorage.setItem('usuario', JSON.stringify(cuenta));
    }

    const avisoCantidad = 'Elige una cantidad entre 1 y 15 unidades por producto';

    async function agregarAlCarrito(producto, unidades) {
        const cuenta = usuario();
        const carrito = cuenta ? await carritoCuenta(cuenta) : null;
        const productos = cuenta ? productosDelCarrito(carrito) : carritoVisitante();
        const existente = productos.find(item => item.id === producto._id);
        const acumuladas = (existente?.quantity || 0) + unidades;
        if (!Number.isInteger(unidades) || unidades < 1 || acumuladas > 15) throw new Error(avisoCantidad);
        if (existente) existente.quantity = acumuladas;
        else productos.push({ id: producto._id, name: producto.name, price: producto.price, quantity: unidades });
        if (cuenta) await guardarCuenta(cuenta, carrito, productos);
        else guardarVisitante(productos);
    }

    async function quitarDelCarrito(producto) {
        const cuenta = usuario();
        if (cuenta) {
            await consultar(`/cart/${idCuenta(cuenta)}/item/${producto}`, { method: 'DELETE' });
        } else {
            guardarVisitante(carritoVisitante().filter(item => item.id !== producto));
        }
    }

    function cambiarCantidad(producto, cantidad) {
        return consultar(`/cart/${idCuenta(usuario())}/item/${producto}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: cantidad })
        });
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

    window.tienda = {
        consultar, usuario, idCuenta, iniciarSesion, carritoCuenta, productosDelCarrito, leerCarrito,
        agregarAlCarrito, quitarDelCarrito, cambiarCantidad, avisoCantidad, precio, total, crearElemento
    };
})();

# VT Solutions | Entrega final GUI E2E

La entrega reúne **22 escenarios Playwright en Chromium** sobre el mismo frontend, la API Express y MongoDB. La regresión de API conserva los 30 casos de Jest y Axios. El [informe técnico en PDF](Informe-Tecnico-GUI-E2E.pdf) describe la arquitectura y los 20 escenarios base. La suite también comprueba el traslado a un carrito existente y la actualización del total antes de permitir una orden si cambió otra sesión.

## Arquitectura y datos

- `e2e/` verifica el catálogo y detalle, el carrito de visitante y el checkout. Los datos de producto, búsqueda y cantidades están en `e2e/data/tienda.json`.
- `e2e-tests/` verifica el carrito de una cuenta autenticada. Usa `e2e-tests/data/cart.json` y crea el usuario y sus productos de prueba mediante la API.
- Las clases en `pages/` agrupan localizadores y acciones. Los archivos en `tests/` describen cada caso y sus resultados esperados. Los helpers de `support/` y `utils/` preparan el entorno y los datos.
- Las pruebas esperan estados observables, como un producto visible o un mensaje de confirmación. Cada ejecución usa una base de datos temporal con un nombre único y comprueba su eliminación al terminar.
- El carrito de visitante conserva su contenido en el navegador. Al iniciar sesión, la selección se traslada al carrito de la cuenta en MongoDB. El checkout registra la orden y vacía ese carrito. Si se reintenta la confirmación, se devuelve la misma orden.

## Reproducción

Usar Node.js 22 y MongoDB 8 local. Abrir PowerShell desde la raíz del repositorio.

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix api-tests ci
npm.cmd --prefix e2e ci
npm.cmd --prefix e2e-tests ci
npm.cmd --prefix e2e exec -- playwright install chromium
npm.cmd --prefix e2e-tests exec -- playwright install chromium
```

Para ejecutar todo, sustituir `27017` por el puerto del MongoDB de pruebas si es distinto.

```powershell
$env:TEST_MONGODB_SERVER = 'mongodb://127.0.0.1:27017'
npm.cmd --prefix api-tests run demo:entrega -- verificacion
npm.cmd --prefix e2e test
npm.cmd --prefix e2e-tests test
```

## Evidencia

La [primera corrida local de integración](evidencias/integracion/resultados.txt) obtuvo 20 casos de navegador y 30 de API aprobados. Incluye capturas del [rechazo de cantidad](evidencias/integracion/cantidad-invalida.png) y del [pedido confirmado](evidencias/integracion/pedido-confirmado.png). El workflow GUI E2E conserva los reportes de la revisión más reciente, que incluyen los casos de regresión adicionales.

- **Catálogo, carrito visitante y checkout:** 7 casos de catálogo, 5 de carrito y 5 de checkout e integración del carrito. Usar `npm.cmd --prefix e2e run report` para ver el reporte HTML.
- **Carrito autenticado:** 5 casos, incluidos el cambio de cantidad, la eliminación y la persistencia confirmada por API. Usar `npm.cmd --prefix e2e-tests run report`.
- **Regresión API:** 30 casos de categorías, productos, carrito y autenticación. El ejecutor genera resultados JSON, consola y verificación de limpieza.
- El workflow **VT Solutions - GUI E2E** ejecuta ambas suites en una matriz y conserva los reportes en GitHub Actions. **VT Solutions - CI** ejecuta las suites con cobertura V8 del backend Express y del frontend Chromium, las reúne en `coverage/lcov.info` y espera el Quality Gate de SonarQube.

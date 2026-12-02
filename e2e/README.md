# Persona 2 · Automatización funcional GUI E2E

Suite de navegador para VT Solutions. Los 15 escenarios cubren catálogo, detalle, carrito y compra. El recorrido completo incluye registro, inicio de sesión, conservación del carrito de visitante, confirmación y comprobación de la orden en MongoDB.

## Ejecutar

Requiere Node.js 22 y MongoDB local disponible en el puerto 27017. Desde la raíz del repositorio, instala las dependencias una vez.

```powershell
npm.cmd ci --prefix backend
Set-Location e2e
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd test
```

Si usás la instancia local de la demostración en el puerto 27018, ejecutá `$env:TEST_MONGODB_SERVER = 'mongodb://127.0.0.1:27018'` antes de `npm.cmd test`. Playwright inicia Express en el puerto 4173 y prepara datos en una base MongoDB temporal por ejecución. El ambiente de pruebas se elimina cuando termina la ejecución.

Para exponer, dentro de `e2e` podés abrir el reporte con `npm.cmd run report` o ejecutar el flujo de compra con el navegador visible.

```powershell
npm.cmd run test:headed -- tests/checkout.spec.js --grep "Registra al comprador"
```

Cada ejecución actualiza el reporte HTML. Abrí o guardá la evidencia de la suite completa antes de ejecutar un solo caso.

## Qué archivos mostrar

| Archivo | Qué explicar |
| --- | --- |
| `tests/catalogo.spec.js` | Un mismo recorrido comprueba tres productos. Se afirma el nombre, la categoría, la descripción, el precio y el identificador en la URL. |
| `data/tienda.json` | Productos, términos de búsqueda y cantidades inválidas que se usan como datos de entrada. Las pruebas se repiten con cada fila del conjunto. |
| `pages/DetallePage.js` | Este Page Object encapsula los localizadores de la ficha y las acciones para abrirla, agregar unidades y pasar al carrito. |
| `tests/carrito.spec.js` | Casos negativos de cantidad y casos de acumulación, eliminación y persistencia al recargar. |
| `tests/checkout.spec.js` | La compra usa formularios reales. La prueba comprueba el mensaje de confirmación, el número de orden y el registro en MongoDB. |
| `playwright.config.js` | Configura Chromium, reportes, trazas de fallos y el servidor local. Los localizadores y aserciones esperan por el estado esperado. |
| `../.github/workflows/gui-e2e.yml` | GitHub Actions prepara Node, MongoDB y Chromium, ejecuta Playwright y adjunta el reporte en **Artifacts**. |

## Evidencia y revisión

- El reporte local se genera en `playwright-report/index.html`. La salida JSON queda en `test-results/resultados.json`. En el caso de compra se adjunta una captura de la confirmación.
- El carrito persiste en el almacenamiento del navegador, asociado a la cuenta después del login. El pedido persiste en una colección de MongoDB. La suite verifica ambas cosas por separado.
- El checkout registra pedidos en estado pendiente. La pantalla anterior mostraba un número de orden y un pago de ejemplo. La pantalla actual muestra el número y el total que devuelve la API.
- La revisión cubrió el recorrido automatizado y la regresión de la API. Fuera del recorrido, la vista anterior de historial de pedidos requiere completar su integración y las cuentas del entorno académico requieren endurecimiento para un uso real.

## Guion breve para Canva

1. **Mi aporte.** «Me encargué de la cobertura funcional desde el navegador. Pasé de verificar respuestas aisladas a comprobar lo que ocurre del catálogo a la compra».
2. **Cómo lo probé.** «Los Page Objects guardan las acciones de cada pantalla. En este JSON cambio el producto o la cantidad y Playwright repite el mismo escenario. Por ejemplo, con cero unidades aparece el mensaje de error y el carrito queda vacío».
3. **Qué demostré.** «El reporte muestra 15 casos. En la compra completa el visitante agrega productos, crea su cuenta, inicia sesión y confirma. Comprobamos que el pedido quedó en MongoDB y que el carrito se vació».

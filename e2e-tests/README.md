# Proyecto 2 — Persona 3: carrito E2E

Para la entrega integrada y los comandos de ambas suites, consultar la [guía GUI E2E](../docs/gui-e2e/README.md). Este archivo también conserva la descripción y las evidencias del aporte original.

Se agregan cinco casos E2E con Playwright Test, Chromium, JavaScript, POM y datos externos. Son el aporte de P3: el equipo debe completar al menos 15 casos. Las pruebas de API anteriores se conservan.

## Instalación y ejecución en PowerShell

Desde la raíz de ESTA copia del repositorio:

```powershell
npm.cmd --prefix backend ci
npm.cmd --prefix e2e-tests ci
npm.cmd --prefix e2e-tests exec -- playwright install chromium
npm.cmd --prefix e2e-tests test
```

Node.js y npm deben estar disponibles. El ejecutor inicia un MongoDB temporal real, conecta el backend original y sirve el frontend en http://localhost:4000. No iniciar otro servidor en 4000: si está ocupado la ejecución falla y limpia su entorno. No usa el servicio ni la base de desarrollo. La primera ejecución puede descargar MongoDB 8.0.16; necesita acceso a Internet. Opcionalmente MONGOMS_SYSTEM_BINARY puede apuntar a un mongod.exe compatible ya instalado.

Para ver el navegador:

```powershell
npm.cmd --prefix e2e-tests run test:headed
```

Para ejecutar solo un caso (también prepara y limpia su entorno):

```powershell
npm.cmd --prefix e2e-tests test -- --grep P3-E2E-05
```

Para abrir el reporte:

```powershell
npm.cmd --prefix e2e-tests run report
```

No ejecutar Playwright directamente contra otra instancia: usar el ejecutor para garantizar el aislamiento. Dejar que termine para comprobar la limpieza.

## Arquitectura

- pages/LoginPage.js: campos y acción de inicio de sesión real.
- pages/CatalogPage.js: selección del producto, agregarlo y navegar al carrito.
- pages/CartPage.js: localizadores, cantidades, eliminación y recarga.
- tests/cart.spec.js: expectativas funcionales de los cinco casos.
- data/cart.json: producto, precio, cantidad inicial, cantidad nueva y cantidades inválidas. Se pueden cambiar conjuntos válidos sin editar las pruebas. El caso negativo recorre cero, negativo y decimal desde este archivo.
- utils/fixtures.js: crea usuario, categoría y producto mediante API, inicia sesión por UI y entrega un navegador aislado por caso. Elimina los recursos propios; los usuarios se eliminan junto con la base temporal al finalizar.
- scripts/run.js: MongoDB temporal en puerto dinámico, Express real, ejecución de Playwright, cierre y comprobación de eliminación de la base.
- playwright.config.js: un worker, sin reintentos, esperas por condiciones, reportes y trazas al fallar.

No se simulan las respuestas del carrito ni se inyecta la sesión en localStorage desde las pruebas. Las acciones del flujo ocurren por UI; la API se utiliza para preparar datos y comprobar persistencia adicional. Los casos no dependen de su orden.

## Casos

| ID | Objetivo | Resultado esperado |
| --- | --- | --- |
| P3-E2E-01 | Agregar producto desde catálogo y navegar | Mensaje de éxito, producto, cantidad inicial y totales correctos |
| P3-E2E-02 | Cambiar cantidad | Confirmación, cantidad, subtotal y total recalculados |
| P3-E2E-03 | Eliminar último producto | Desaparece, carrito vacío, total cero y checkout deshabilitado; persiste al recargar |
| P3-E2E-04 | Persistir cambio | Tras recargar, producto y nueva cantidad se conservan; API confirma cantidad |
| P3-E2E-05 | Cantidades inválidas | Cero, negativo y decimal muestran error y no alteran cantidad ni total; API confirma los datos |

Cuatro escenarios positivos y uno negativo con tres conjuntos de datos. Una prueba negativa aprobada significa que se rechazó la operación inválida correctamente.

## Cambios necesarios en la aplicación

En main revisado (2081248), catálogo y carrito eran pantallas con datos de ejemplo, sin cargar sus scripts funcionales. No había configuración E2E. Se conectaron ambas pantallas a la API existente; el carrito ahora usa MongoDB como fuente de datos y mantiene la clave local carrito para compatibilidad con el checkout existente. Se conectó el login con los IDs esperados por su script y se corrigió su referencia Login.js a login.js. Se rechazan cantidades no enteras o menores a uno desde la interfaz, según la regla existente del endpoint de actualización. Se escapan los nombres recibidos al generar HTML.

No se modificaron controladores, modelos ni los casos API. El checkout completo, cupones y búsqueda no están cubiertos por estos cinco casos. El carrito sin registro recibe 404 de la API existente; la UI lo representa como vacío. Esta integración debe coordinarse con P1 antes de publicar para evitar duplicar clases de página.

## Evidencias y resultados

Ejecución real de Chromium: cinco aprobadas, cero fallidas y base temporal eliminada. Resultado verificable en evidencias/resultado-p3.json y cinco capturas en evidencias/. La regresión de API también obtuvo 30/30, con limpieza confirmada; archivos evidencias/regresion-api.txt y evidencias/regresion-api-entorno.json.

Cada ejecución genera results.json, environment.json y playwright-report/index.html (con pantallas finales adjuntas); no se incluyen dependencias ni reportes voluminosos en Git. Las trazas se conservan al fallar. Las evidencias corresponden al código local modificado, no a main publicado.

Rama codex/p3-carrito-e2e preparada desde main 2081248. Las evidencias corresponden a una ejecución de esta contribución sobre esa base. Se conserva sin cambios el ejecutor API actual de main, incluido el fallo controlado. Falta integrar los casos de P1/P2 y el PDF técnico conjunto de la entrega.

## Explicación para la demostración

Mi aporte de Persona 3 automatiza cinco escenarios del carrito desde Chromium. Cada prueba crea sus datos y entra por el formulario de inicio de sesión. Las clases de página concentran las acciones; los casos comprueban lo que ve el usuario y la persistencia. Los datos están en un JSON. El ejecutor levanta la aplicación con una base temporal real y la elimina al finalizar. Mostraré agregar, actualizar, eliminar, recargar y rechazar cantidades inválidas; después abriré el reporte con las evidencias.

Referencias de implementación: [fixtures de Playwright](https://playwright.dev/docs/test-fixtures) y [POM](https://playwright.dev/docs/pom).

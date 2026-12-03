# Operación del ambiente de SonarQube

La carpeta de trabajo es CVVS/vtsolutions-sonar. La rama de entrega es caso3-sonarqube. Los archivos .scannerwork y coverage se generan en cada ejecución y se ignoran en Git.

## Referencia de la instancia de entrega

La instalación de entrega usa SonarQube Community Build 26.11.0.134175 en modo Standard Experience. El proyecto privado `vt-solutions` conserva el Quality Gate **Sonar way** con cero incidencias nuevas, todos los hotspots nuevos revisados, cobertura nueva de al menos 80 % y duplicación nueva de hasta 3 %.

La instancia nueva reconstruye la referencia con `4c7e5c6d57e453e3463ce63243ff955d401aa313`, código de la [última ejecución aprobada de main](https://github.com/rodrylms14/pagina-web-vtsolutions-main/actions/runs/43013945657). Sus fuentes coinciden con las de la ejecución normal documentada en `2e328b6`. Se analizó la revisión histórica con fecha 2026-11-11 y se fijó como `SPECIFIC_ANALYSIS` para la rama principal de SonarQube. El historial anterior se conserva como evidencia en este repositorio.

GitHub Actions consume un token exclusivo de análisis y la URL HTTPS del túnel mediante `SONAR_TOKEN` y `SONAR_HOST_URL`. Al cambiar la URL temporal, actualizar el secreto y verificar que el escáner vuelva a completar el análisis. El equipo debe mantener encendida la computadora que aloja el servidor durante las ejecuciones.

## Arranque de la instalación original

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Users\Agggg\Documents\Codex\2026-10-20\CVVS\preparar-demostracion.ps1"
```

Este comando comprueba SonarQube para Windows y MongoDB, inicia o reutiliza el túnel y actualiza SONAR_HOST_URL en el repositorio. Requiere la cuenta colaboradora de Git configurada en esta computadora. El token de SonarQube ya está guardado como SONAR_TOKEN en GitHub. Antes de reiniciar el servidor se necesitan aproximadamente 23,8 GiB libres en C.

## Ejecución local de las pruebas con cobertura

Requisitos para otra computadora con Windows, Linux o macOS: Node.js 22 actualizado, npm, MongoDB 8 en 127.0.0.1 puerto 27017 y un servidor SonarQube accesible. Clonar el repositorio e instalar backend y api-tests con sus package-lock.json.

```powershell
npm.cmd ci --prefix ./backend
npm.cmd ci --prefix ./api-tests
npm.cmd ci --prefix ./e2e
npm.cmd ci --prefix ./e2e-tests
npm.cmd --prefix e2e exec -- playwright install chromium
npm.cmd --prefix e2e-tests exec -- playwright install chromium
npm.cmd --prefix api-tests run cobertura -- sonar-cobertura
```

En Linux y macOS se usa `npm` en lugar de `npm.cmd`. Usar `TEST_MONGODB_SERVER` si MongoDB escucha en un puerto distinto de 27017. Los ejecutores crean bases temporales con nombres únicos y comprueban su eliminación. c8 une la cobertura real de Express con los puntos de captura V8 del navegador en el mismo LCOV.

## Análisis local

Instalar SonarScanner CLI 8.0.1.6346 para el sistema operativo. En PowerShell introducir el token sin almacenarlo en el archivo del proyecto.

```powershell
$tokenSeguro = Read-Host 'Token de SonarQube' -AsSecureString
$env:SONAR_TOKEN = [System.Net.NetworkCredential]::new('', $tokenSeguro).Password
$env:SONAR_HOST_URL = 'http://127.0.0.1:9000'
try {
    & '..\sonar-tools\sonar-scanner-8.0.1.6346-windows-x64\bin\sonar-scanner.bat' '-Dsonar.qualitygate.wait=true'
} finally {
    Remove-Item Env:\SONAR_TOKEN -ErrorAction SilentlyContinue
    Remove-Item Env:\SONAR_HOST_URL -ErrorAction SilentlyContinue
    Remove-Variable tokenSeguro -ErrorAction SilentlyContinue
}
```

El informe LCOV debe existir en coverage/lcov.info antes de invocar el scanner. Guardar el resumen de pruebas, su registro de entorno y report-task.txt como evidencia. Coordinar los análisis locales con los de Actions porque el dashboard conserva la última instantánea del proyecto.

## Activación de la protección por el propietario

El propietario del repositorio debe iniciar sesión en GitHub CLI con su cuenta y ejecutar desde la raíz del repositorio, después de revisar el PR y de confirmar el check correcto.

```powershell
gh api --method PUT repos/rodrylms14/pagina-web-vtsolutions-main/branches/main/protection --input docs/proteccion-main.json
```

El archivo exige el check Pruebas API y SonarQube y actualizar la rama antes de integrar. Aplica el requisito también al propietario. La cuenta colaboradora que preparó la integración carece del permiso para activarlo. Revisar cualquier protección nueva del equipo antes de aplicar esta configuración.

## Cierre del túnel

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Users\Agggg\Documents\Codex\2026-10-20\CVVS\iniciar-tunel-sonarqube.ps1" -Detener
```

Para consultar los resultados durante la demostración se utiliza la URL HTTPS que imprime preparar-demostracion.ps1 y una cuenta con permiso de lectura en el proyecto privado. Para utilizar otra computadora como servidor se instala Community Build y se adapta el arranque al sistema operativo. La configuración de fuentes y el workflow evitan rutas absolutas de esta computadora.

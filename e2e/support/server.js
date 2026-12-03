const { conectar, mongoose } = require('./database');
const app = require('../../backend/src/app');
const { takeCoverage } = require('node:v8');

async function iniciar() {
    await conectar();
    if (process.env.VT_BROWSER_COVERAGE) {
        // Playwright puede terminar el servidor sin darle tiempo de guardar la cobertura en Windows.
        app.post('/__pruebas__/cobertura', (_solicitud, respuesta) => {
            takeCoverage();
            respuesta.sendStatus(204);
        });
    }
    const servidor = app.listen(Number(process.env.PORT), '127.0.0.1');
    servidor.once('error', error => {
        console.error(error.message);
        process.exit(1);
    });
    process.once('SIGTERM', () => servidor.close(() => mongoose.disconnect()));
}

iniciar().catch(error => {
    console.error('No se pudo iniciar el entorno GUI E2E:', error.message);
    process.exitCode = 1;
});

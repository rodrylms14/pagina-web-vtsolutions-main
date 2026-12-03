const { spawnSync } = require('node:child_process');
const { mkdtempSync, readdirSync, rmSync, statSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const temp = mkdtempSync(path.join(tmpdir(), 'vt-coverage-'));
const env = { ...process.env, NODE_V8_COVERAGE: temp, VT_BROWSER_COVERAGE: temp };
const gui = path.join(root, 'e2e');
const carrito = path.join(root, 'e2e-tests');
const apiArgs = process.argv.slice(2);

function ejecutar(cwd, args, environment) {
    const resultado = spawnSync(process.execPath, args, { cwd, env: environment, stdio: 'inherit', windowsHide: true });
    if (resultado.error) throw resultado.error;
    return resultado.status ?? 1;
}

try {
    const casos = [
        [root, [path.join(__dirname, 'run-entrega.js'), ...apiArgs]],
        [gui, [require.resolve('@playwright/test/cli', { paths: [gui] }), 'test']],
        [carrito, [path.join(carrito, 'scripts/run.js')]]
    ];
    let pruebas = 0;
    for (const [cwd, args] of casos) {
        pruebas = ejecutar(cwd, args, env);
        if (pruebas !== 0) break;
    }
    const reporte = ejecutar(root, [
        path.join(__dirname, '../node_modules/c8/bin/c8.js'), 'report',
        '--temp-directory', temp, '--all',
        '--src=backend/src', '--src=frontend/js',
        '--include=backend/src/**/*.js', '--include=frontend/js/**/*.js',
        '--reports-dir=coverage', '--reporter=text', '--reporter=lcov'
    ], process.env);

    process.exitCode = pruebas || reporte;
    if (process.exitCode === 0 && (
        !readdirSync(temp).some(file => file.startsWith('browser-')) ||
        !statSync(path.join(root, 'coverage/lcov.info')).size
    )) {
        throw new Error('Faltan datos de cobertura de Chromium o el reporte LCOV.');
    }
} finally {
    rmSync(temp, { recursive: true, force: true });
}

const { randomUUID } = require('node:crypto');
const { writeFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const frontend = path.resolve(__dirname, '../../frontend');
const hostsLocales = ['localhost', '127.0.0.1'];
const sesiones = new WeakMap();

async function registrarCobertura(page) {
    await sesiones.get(page)?.();
}

async function conCobertura(page, use, guardarServidor = false) {
    const destino = process.env.VT_BROWSER_COVERAGE;
    if (!destino) return use(page);

    const session = await page.context().newCDPSession(page);
    await session.send('Profiler.enable');
    await session.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });

    async function guardar() {
        const { result: entradas } = await session.send('Profiler.takePreciseCoverage');
        const result = [];
        for (const entrada of entradas) {
            if (!entrada.url.startsWith('http')) continue;
            const url = new URL(entrada.url);
            if (!hostsLocales.includes(url.hostname) ||
                !/^\/js\/[\w.-]+\.js$/.test(url.pathname)) continue;
            result.push({
                scriptId: entrada.scriptId,
                url: pathToFileURL(path.join(frontend, url.pathname)).href,
                functions: entrada.functions
            });
        }
        if (result.length) {
            await writeFile(path.join(destino, 'browser-' + randomUUID() + '.json'), JSON.stringify({ result }));
        }
    }

    sesiones.set(page, guardar);
    try {
        await use(page);
    } finally {
        sesiones.delete(page);
        try {
            await guardar();
            await session.send('Profiler.stopPreciseCoverage');
        } finally {
            await session.detach();
        }
        if (guardarServidor) {
            const respuesta = await page.request.post('/__pruebas__/cobertura');
            if (respuesta.status() !== 204) throw new Error('No se pudo registrar la cobertura del backend GUI');
        }
    }
}

module.exports = { conCobertura, registrarCobertura };

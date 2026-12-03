const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');
const { conCobertura } = require('./cobertura');

const test = base.extend({
    page: async ({ page }, use) => {
        // Usamos las mismas versiones de Bootstrap sin depender del CDN durante la prueba.
        await page.route(/^https:\/\//, route => {
            const url = new URL(route.request().url());
            const recurso = url.hostname === 'cdn.jsdelivr.net' &&
                url.pathname.match(/^\/npm\/bootstrap@(5\.3\.[38])\/dist\/(css\/bootstrap\.min\.css|js\/bootstrap\.bundle\.min\.js)$/);
            if (!recurso) return route.abort();

            const [, version, archivo] = recurso;
            const paquete = 'bootstrap-' + version.replaceAll('.', '-');
            return route.fulfill({
                path: require.resolve(paquete + '/dist/' + archivo),
                headers: { 'access-control-allow-origin': '*' }
            });
        });
        await conCobertura(page, use, true);
    },
    comprador: async ({ request }, use) => {
        const credenciales = {
            name: 'Comprador E2E',
            email: randomUUID() + '@demo.test',
            password: 'SoloPrueba123'
        };
        const respuesta = await request.post('/api/auth/register', { data: credenciales });
        expect(respuesta.status(), 'El usuario de prueba debe quedar creado').toBe(201);
        const { data } = await respuesta.json();
        await use({ ...credenciales, id: data.id });
    }
});

module.exports = { test, expect };

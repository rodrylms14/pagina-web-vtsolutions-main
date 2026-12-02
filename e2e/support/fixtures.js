const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');

const test = base.extend({
    page: async ({ page }, use) => {
        // La UI local conserva Bootstrap. Imágenes y otros recursos de terceros son ajenos a la prueba.
        await page.route(/^https:\/\//, route => {
            const url = new URL(route.request().url());
            return url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/bootstrap@')
                ? route.continue()
                : route.abort();
        });
        await use(page);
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

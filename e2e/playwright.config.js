const { randomUUID } = require('node:crypto');
const { defineConfig, devices } = require('@playwright/test');

const port = process.env.GUI_E2E_PORT || '4173';
const baseURL = 'http://127.0.0.1:' + port;

// Playwright comparte una base desechable entre sus procesos de esta ejecución.
process.env.GUI_E2E_DB ||= 'vt_gui_e2e_' + randomUUID().replaceAll('-', '');

module.exports = defineConfig({
    testDir: './tests',
    workers: 2,
    forbidOnly: Boolean(process.env.CI),
    reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/resultados.json' }]],
    globalSetup: './support/setup.js',
    use: {
        baseURL,
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure'
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: 'node support/server.js',
        url: baseURL + '/api/test',
        env: { PORT: port },
        reuseExistingServer: false,
        gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 }
    }
});

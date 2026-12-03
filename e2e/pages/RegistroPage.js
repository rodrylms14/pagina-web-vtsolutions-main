const { registrarCobertura } = require('../support/cobertura');

class RegistroPage {
    constructor(page) {
        this.page = page;
        this.nombre = page.locator('#nombre');
        this.correo = page.locator('#correo');
        this.clave = page.locator('#password');
        this.confirmacion = page.locator('#confirmPassword');
        this.registrar = page.getByRole('button', { name: 'Registrarse' });
    }

    async abrirDesdeLogin() {
        await registrarCobertura(this.page);
        await this.page.goto('/Login.html');
        await this.page.getByRole('link', { name: 'Regístrate' }).click();
    }

    async registrarUsuario({ name, email, password }) {
        await this.nombre.fill(name);
        await this.correo.fill(email);
        await this.clave.fill(password);
        await this.confirmacion.fill(password);

        const mensaje = this.page.waitForEvent('dialog').then(async dialogo => {
            const texto = dialogo.message();
            await dialogo.accept();
            return texto;
        });
        await this.registrar.click();
        return mensaje;
    }
}

module.exports = RegistroPage;

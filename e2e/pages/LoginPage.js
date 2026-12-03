const { registrarCobertura } = require('../support/cobertura');

class LoginPage {
    constructor(page) {
        this.page = page;
        this.correo = page.getByLabel('Correo electrónico');
        this.clave = page.getByLabel('Contraseña');
        this.entrar = page.getByRole('button', { name: 'Iniciar Sesión' });
    }

    async iniciarSesion({ email, password }) {
        await registrarCobertura(this.page);
        await this.page.goto('/Login.html');
        await this.correo.fill(email);
        await this.clave.fill(password);
        // Se captura el mensaje que vería el usuario antes de cerrar el diálogo.
        const mensaje = this.page.waitForEvent('dialog').then(async dialogo => {
            const texto = dialogo.message();
            await dialogo.accept();
            return texto;
        });
        await this.entrar.click();
        return mensaje;
    }
}

module.exports = LoginPage;

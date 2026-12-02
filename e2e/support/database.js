const mongoose = require('../../backend/node_modules/mongoose');

function conectar() {
    const servidor = process.env.TEST_MONGODB_SERVER || 'mongodb://127.0.0.1:27017';
    const entornoLocal = /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(servidor);
    const base = process.env.GUI_E2E_DB;
    if (!entornoLocal || !/^vt_gui_e2e_[a-f\d]{32}$/.test(base || '')) {
        throw new Error('GUI E2E requiere un servidor MongoDB local y una base temporal propia');
    }
    return mongoose.connect(servidor, {
        dbName: base,
        autoCreate: false,
        autoIndex: false,
        serverSelectionTimeoutMS: 5000
    });
}

module.exports = { conectar, mongoose };

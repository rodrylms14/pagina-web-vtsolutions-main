const { conectar, mongoose } = require('./database');
const Category = require('../../backend/src/models/Category');
const Product = require('../../backend/src/models/Product');
const User = require('../../backend/src/models/User');
const datos = require('../data/tienda.json');

async function limpiar() {
    try {
        const nombre = mongoose.connection.name;
        await mongoose.connection.dropDatabase();
        const { databases } = await mongoose.connection.db.admin().listDatabases();
        if (databases.some(base => base.name === nombre)) throw new Error('No se pudo comprobar la limpieza');
        console.log('Limpieza E2E comprobada: base temporal eliminada');
    } finally {
        await mongoose.disconnect();
    }
}

module.exports = async () => {
    await conectar();
    if ((await mongoose.connection.listCollections()).length > 0) {
        await mongoose.disconnect();
        throw new Error('La base E2E ya contiene datos. Ejecuta la suite con una base nueva.');
    }
    try {
        await User.createIndexes();
        const categorias = await Category.insertMany(datos.categorias.map(name => ({ name })));
        // Los productos de prueba son datos reales de MongoDB con valores reproducibles.
        await Product.insertMany(datos.productos.map(({ _id, name, description, price, image, categoria }) => ({
            _id, name, description, price, image,
            category: categorias.find(item => item.name === categoria)._id
        })));
    } catch (error) {
        await limpiar();
        throw error;
    }
    return limpiar;
};

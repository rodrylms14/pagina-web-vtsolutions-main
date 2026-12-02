const express = require('express');
const cors = require('cors');
const path = require('node:path');

const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const externalRoutes = require('./routes/externalRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', testRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/external', externalRoutes);
app.use('/api/categories', categoryRoutes);
// El navegador y la API comparten origen, independientemente del puerto.
app.use(express.static(path.join(__dirname, '../../frontend')));

module.exports = app;

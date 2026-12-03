const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const { isValidObjectId } = require('mongoose');

// Crear orden
const createOrder = async (req, res) => {
  try {
    const { user, total, status, cartId, cartVersion } = req.body;
    let { products } = req.body;
    let cart;
    if (cartId != null) {
      if (!isValidObjectId(cartId) || !isValidObjectId(user)) {
        return res.status(400).json({ ok: false, message: 'Carrito o usuario inválido' });
      }
      // El pedido usa el ID de este carrito para que repetir la confirmación no lo duplique.
      const previousOrder = await Order.findOne({ _id: cartId, user });
      if (previousOrder) {
        await Cart.deleteOne({ _id: cartId, user, checkoutStarted: true });
        return res.status(200).json({ ok: true, data: previousOrder });
      }
      cart = await Cart.findOne({ _id: cartId, user });
      if (!cart) return res.status(404).json({ ok: false, message: 'Carrito no encontrado' });
      if (!cart.checkoutStarted && cartVersion != null && cartVersion !== cart.__v) {
        return res.status(409).json({ ok: false, message: 'El carrito cambió. Recargá la página para revisar el nuevo total' });
      }
      products = cart.products.map(({ product, quantity }) => ({ product, quantity }));
    }
    if (!user || !Array.isArray(products) || products.length === 0 || (total == null && !cart)) {
      return res.status(400).json({
        ok: false,
        message: 'Debe enviar user, products y total'
      });
    }

    const userExists = await User.findById(user);

    if (!userExists) {
      return res.status(404).json({
        ok: false,
        message: 'Usuario no encontrado' 
      });
    }

    let totalEnCentavos = 0;
    for (const item of products) {
      const quantity = item.quantity ?? 1;
      if (!Number.isSafeInteger(quantity) || quantity < 1) {
        return res.status(400).json({ ok: false, message: 'La cantidad debe ser un entero positivo' });
      }
      const productExists = await Product.findById(item.product);

      if (!productExists) {
        return res.status(404).json({
          ok: false,
          message: `Producto no encontrado: ${item.product}`
        });
      }
      // El monto del pedido se calcula con los precios vigentes de MongoDB.
      totalEnCentavos += Math.round(productExists.price * 100) * quantity;
    }

    const orderData = {
      user,
      products,
      total: totalEnCentavos / 100,
      status: cart ? 'pendiente' : status || 'pendiente'
    };
    let savedOrder;
    if (cart) {
      if (!cart.checkoutStarted) {
        // El guardado con versión evita confirmar una selección que cambió durante la consulta.
        cart.checkoutStarted = true;
        await cart.save();
      }
      savedOrder = await Order.findOneAndUpdate(
        { _id: cart._id, user },
        { $setOnInsert: orderData },
        { upsert: true, returnDocument: 'after' }
      );
      await Cart.deleteOne({ _id: cart._id, user, checkoutStarted: true });
    } else {
      savedOrder = await new Order(orderData).save();
    }

    return res.status(201).json({
      ok: true,
      message: 'Orden creada correctamente',
      data: savedOrder
    });
  } catch (error) {
    if (error.name === 'VersionError' || error.name === 'DocumentNotFoundError' || error.code === 11000) {
      return res.status(409).json({ ok: false, message: 'El carrito cambió. Volvé a intentar la confirmación' });
    }
    return res.status(500).json({
      ok: false,
      message: 'Error al crear orden',
      error: error.message
    });
  }
};

// Obtener órdenes por usuario
const getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ user: userId })
      .populate('user')
      .populate('products.product');

    if (!orders || orders.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'No se encontraron órdenes para este usuario'
      });
    }

    return res.status(200).json({
      ok: true,
      data: orders
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: 'Error al obtener órdenes',
      error: error.message
    });
  }
};

// Actualizar orden
const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { products, total, status } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        ok: false,
        message: 'Orden no encontrada'
      });
    }

    if (products) {
      if (!Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          ok: false,
          message: 'Products debe ser un arreglo válido'
        });
      }

      for (const item of products) {
        const productExists = await Product.findById(item.product);

        if (!productExists) {
          return res.status(404).json({
            ok: false,
            message: `Producto no encontrado: ${item.product}`
          });
        }
      }

      order.products = products;
    }

    if (total != null) {
      order.total = total;
    }

    if (status) {
      order.status = status;
    }

    const updatedOrder = await order.save();

    return res.status(200).json({
      ok: true,
      message: 'Orden actualizada correctamente',
      data: updatedOrder
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: 'Error al actualizar orden',
      error: error.message
    });
  }
};

// Eliminar orden
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedOrder = await Order.findByIdAndDelete(id);

    if (!deletedOrder) {
      return res.status(404).json({
        ok: false,
        message: 'Orden no encontrada'
      });
    }

    return res.status(200).json({
      ok: true,
      message: 'Orden eliminada correctamente',
      data: deletedOrder
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: 'Error al eliminar orden',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrdersByUserId,
  updateOrder,
  deleteOrder
};

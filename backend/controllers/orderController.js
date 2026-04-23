const Order = require('../models/Order');

const createOrder = async (req, res) => {
  try {
    const { customerName, email, phone, pickupDate, items } = req.body;

    // ✅ Validation
    if (!customerName || !email || !phone || !pickupDate || !items || items.length === 0) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // ✅ Calculate total price
    const totalPrice = items.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    // ✅ Create order
    const order = new Order({
      customerName,
      email,
      phone,
      pickupDate,
      items,
      totalPrice,
    });

    const savedOrder = await order.save();

    res.status(201).json(savedOrder);
  } catch (error) {
    console.error('ORDER ERROR:', error); // 👈 check terminal here
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createOrder };

const mongoose = require('mongoose');
const Joi = require('joi');
const Order = require('../models/Order');
const Book = require('../models/Book');
const payment = require('../utils/paymentService');

module.exports = {
  async create(req, res) {
    const schema = Joi.object({
      books: Joi.array().items(Joi.object({ bookId: Joi.string().required(), quantity: Joi.number().integer().min(1).required() })).min(1).required(),
      paymentMethod: Joi.string().default('Credit Card'),
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      const items = [];
      let total = 0;

      for (const it of value.books) {
        const book = await Book.findById(it.bookId).session(session);
        if (!book) throw new Error('Book not found');
        if (book.stock < it.quantity) throw new Error('Insufficient stock');
        const price = book.price;
        items.push({ book: book._id, quantity: it.quantity, price });
        total += price * it.quantity;
        book.stock -= it.quantity;
        await book.save({ session });
      }

      const pay = await payment.processPayment({ amount: total, method: value.paymentMethod, customerId: req.user._id });
      if (!pay.success) throw new Error('Payment failed');

      const order = await Order.create([{ customer: req.user._id, items, totalAmount: total, status: 'Paid', paymentMethod: value.paymentMethod }], { session });
      await session.commitTransaction();
      session.endSession();
      const obj = order[0];
      res.status(201).json({ success: true, message: 'Order placed successfully', data: obj });
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      res.status(400).json({ success: false, message: err.message });
    }
  },

  async list(req, res) {
    const { status } = req.query;
    const q = {};
    if (status) q.status = status;
    const orders = await Order.find(q).populate('customer', 'name email').populate('items.book', 'title');
    res.json({ success: true, data: orders });
  },

  async get(req, res) {
    const order = await Order.findById(req.params.id).populate('customer', 'name email').populate('items.book', 'title');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  },

  async updateStatus(req, res) {
    const schema = Joi.object({ status: Joi.string().valid('Pending', 'Paid', 'Shipped', 'Cancelled').required() });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: value.status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, message: 'Order status updated', data: order });
  },

  // Aggregation: daily sales
  async dailySales(req, res) {
    const agg = await Order.aggregate([
      { $match: { status: { $in: ['Paid', 'Shipped'] } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, totalSales: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json({ success: true, data: agg });
  },

  // Aggregation: top selling books
  async topBooks(req, res) {
    const agg = await Order.aggregate([
      { $unwind: '$items' },
      { $group: { _id: '$items.book', quantitySold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } } } },
      { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { _id: 0, bookId: '$book._id', title: '$book.title', quantitySold: 1, revenue: 1 } },
      { $sort: { quantitySold: -1 } },
      { $limit: 10 },
    ]);
    res.json({ success: true, data: agg });
  },
};


const Joi = require('joi');
const Book = require('../models/Book');
const Author = require('../models/Author');

module.exports = {
  async create(req, res) {
    const schema = Joi.object({
      title: Joi.string().required(),
      authorId: Joi.string().required(),
      price: Joi.number().positive().required(),
      stock: Joi.number().integer().min(0).default(0),
      category: Joi.string().allow(''),
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const author = await Author.findById(value.authorId);
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    const book = await Book.create({
      title: value.title,
      author: author._id,
      price: value.price,
      stock: value.stock,
      category: value.category,
      seller: req.user?._id,
    });
    res.status(201).json({ success: true, message: 'Book added successfully', data: book });
  },

  async list(req, res) {
    const { category, authorId, page = 1, limit = 10 } = req.query;
    const q = {};
    if (category) q.category = category;
    if (authorId) q.author = authorId;
    const books = await Book.find(q)
      .populate('author', 'name')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: books });
  },

  async get(req, res) {
    const book = await Book.findById(req.params.id).populate('author', 'name');
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, data: book });
  },

  async update(req, res) {
    const schema = Joi.object({
      title: Joi.string(),
      price: Joi.number().positive(),
      stock: Joi.number().integer().min(0),
      category: Joi.string().allow(''),
    });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const book = await Book.findByIdAndUpdate(req.params.id, value, { new: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, message: 'Book updated', data: book });
  },

  async remove(req, res) {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, message: 'Book deleted' });
  },

  async uploadImage(req, res) {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    book.coverImagePath = `/${req.file.destination.split('/').pop()}/${req.file.filename}`; // /uploads/<file>
    await book.save();
    res.json({ success: true, message: 'Book cover uploaded successfully', data: {
      fileName: req.file.filename,
      filePath: book.coverImagePath,
      uploadedAt: new Date().toISOString(),
    }});
  },
};
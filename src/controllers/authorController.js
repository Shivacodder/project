
const Joi = require('joi');
const Author = require('../models/Author');
const Book = require('../models/Book');

module.exports = {
  async create(req, res) {
    const schema = Joi.object({ name: Joi.string().required(), bio: Joi.string().allow('') });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const author = await Author.create(value);
    res.status(201).json({ success: true, message: 'Author created', data: author });
  },
  async list(req, res) {
    const authors = await Author.find().sort('name');
    res.json({ success: true, data: authors });
  },
  async get(req, res) {
    const author = await Author.findById(req.params.id);
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    res.json({ success: true, data: author });
  },
  async update(req, res) {
    const schema = Joi.object({ name: Joi.string(), bio: Joi.string().allow('') });
    const { value, error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.message });
    const author = await Author.findByIdAndUpdate(req.params.id, value, { new: true });
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    res.json({ success: true, message: 'Author updated', data: author });
  },
  async remove(req, res) {
    const author = await Author.findByIdAndDelete(req.params.id);
    if (!author) return res.status(404).json({ success: false, message: 'Author not found' });
    res.json({ success: true, message: 'Author deleted' });
  },
  async booksByAuthor(req, res) {
    const books = await Book.find({ author: req.params.id });
    res.json({ success: true, data: books });
  },
};

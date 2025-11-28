
const Book = require('../../models/Book');

describe('Book Model Validation', () => {
  test('should require title and price', () => {
    const book = new Book({});
    const errors = book.validateSync()?.errors || {};
    expect(errors['title']).toBeDefined();
    expect(errors['price']).toBeDefined();
  });
});

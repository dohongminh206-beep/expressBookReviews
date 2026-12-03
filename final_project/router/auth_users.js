const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const books = require('./booksdb');
const regd_users = express.Router();
const users = [];
const isValid = username => users.some(user => user.username === username);
const authenticatedUser = (username, password) => {
  const user = users.find(item => item.username === username);
  if (!user || typeof password !== 'string') return false;
  const hash = crypto.scryptSync(password, user.salt, 64);
  return crypto.timingSafeEqual(hash, Buffer.from(user.passwordHash, 'hex'));
};
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!authenticatedUser(username, password)) return res.status(401).json({ message: 'Invalid username or password.' });
  req.session.accessToken = jwt.sign({ username }, process.env.JWT_SECRET || 'bookshop-local-jwt-secret', { expiresIn: '1h' });
  return res.json({ message: `User ${username} successfully logged in.` });
});
regd_users.put('/auth/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  const review = req.query.review;
  if (typeof review !== 'string' || !review.trim()) return res.status(400).json({ message: 'Review is required.' });
  book.reviews[req.user.username] = review;
  return res.json({ message: 'Review added or updated successfully.', reviews: book.reviews });
});
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: 'Book not found.' });
  if (!Object.prototype.hasOwnProperty.call(book.reviews, req.user.username)) return res.status(404).json({ message: 'Your review was not found.' });
  delete book.reviews[req.user.username];
  return res.json({ message: 'Review deleted successfully.', reviews: book.reviews });
});
module.exports = { authenticated: regd_users, isValid, users };


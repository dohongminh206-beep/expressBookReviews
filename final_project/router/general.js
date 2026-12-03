const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const books = require('./booksdb');
const { isValid, users } = require('./auth_users');
const public_users = express.Router();
public_users.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) return res.status(400).json({ message: 'Username and password are required.' });
  if (isValid(username)) return res.status(409).json({ message: 'Username already exists.' });
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(password, salt, 64).toString('hex');
  users.push({ username, salt, passwordHash });
  return res.status(201).json({ message: `User ${username} successfully registered.` });
});
public_users.get('/', (req, res) => res.json(books));
public_users.get('/isbn/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book ? res.json(book) : res.status(404).json({ message: 'Book not found.' });
});
public_users.get('/author/:author', (req, res) => {
  const matches = Object.entries(books).filter(([, book]) => book.author.toLowerCase() === req.params.author.toLowerCase());
  return res.json(Object.fromEntries(matches));
});
public_users.get('/title/:title', (req, res) => {
  const matches = Object.entries(books).filter(([, book]) => book.title.toLowerCase() === req.params.title.toLowerCase());
  return res.json(Object.fromEntries(matches));
});
public_users.get('/review/:isbn', (req, res) => {
  const book = books[req.params.isbn];
  return book ? res.json(book.reviews) : res.status(404).json({ message: 'Book not found.' });
});
// Axios clients demonstrate async/await and promises for the four read operations.
const baseURL = process.env.BOOKSHOP_URL || `http://127.0.0.1:${process.env.PORT || 5000}`;
const getAllBooks = async () => (await axios.get(`${baseURL}/`)).data;
const getBooksByISBN = isbn => axios.get(`${baseURL}/isbn/${encodeURIComponent(isbn)}`).then(response => response.data);
const getBooksByAuthor = async author => (await axios.get(`${baseURL}/author/${encodeURIComponent(author)}`)).data;
const getBooksByTitle = title => axios.get(`${baseURL}/title/${encodeURIComponent(title)}`).then(response => response.data);
module.exports = { general: public_users, getAllBooks, getBooksByISBN, getBooksByAuthor, getBooksByTitle };


const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const customerRoutes = require('./router/auth_users').authenticated;
const generalRoutes = require('./router/general').general;
const app = express();
app.use(express.json());
app.use('/customer', session({ secret: process.env.SESSION_SECRET || 'bookshop-local-session-secret', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } }));
app.use('/customer/auth', (req, res, next) => {
  const token = req.session && req.session.accessToken;
  if (!token) return res.status(401).json({ message: 'Please log in first.' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'bookshop-local-jwt-secret');
    next();
  } catch (error) { return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' }); }
});
app.use('/customer', customerRoutes);
app.use('/', generalRoutes);
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server is running on port ${port}`));


// backend/routes/userRoutes.js

const express = require('express');
const { registerUser, loginUser, getAllUsers } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware'); // Import the middleware

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// When a GET request comes to '/', first run the 'protect' middleware,
// and if it succeeds, then run the 'getAllUsers' controller.
router.get('/', protect, getAllUsers);

module.exports = router;
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
  // Get the name, email, and password from the request body
  const { name, email, password } = req.body;

  try {
    // 1. Check if all fields are filled
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please enter all fields' });
    }

    // 2. Check if the user already exists in the database
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 3. Hash the password
    const salt = await bcrypt.genSalt(10); // Generate a "salt"
    const hashedPassword = await bcrypt.hash(password, salt); // Hash the password with the salt

    // 4. Create the new user in the database
    const user = await User.create({
      name,
      email,
      password: hashedPassword, // Store the hashed password
    });

    // 5. If user created successfully, send back user data and a token
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        // Create and sign a new token
        token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
          expiresIn: '30d',
        }),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// We will add the loginUser function here later
// const loginUser = async (req, res) => { ... }

module.exports = { registerUser };
// Add this function in userController.js
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Find the user by email
    const user = await User.findOne({ email });

    // 2. Check if user exists and if the password matches
    // We use bcrypt.compare to compare the plain text password with the hashed one
    if (user && (await bcrypt.compare(password, user.password))) {
      // If they match, send back the user data and a new token
      res.status(200).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
          expiresIn: '30d',
        }),
      });
    } else {
      // If user doesn't exist or password doesn't match, send an error
      // Use a generic message for security
      res.status(400).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
// Change this line at the bottom of the file
module.exports = { registerUser, loginUser };

// In backend/controllers/userController.js

const getAllUsers = async (req, res) => {
  try {
    // req.user.id is added by our upcoming authentication middleware
    // It finds all users EXCEPT the one who is currently logged in
    const users = await User.find({ _id: { $ne: req.user.id } }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
// At the bottom of backend/controllers/userController.js
module.exports = { registerUser, loginUser, getAllUsers };
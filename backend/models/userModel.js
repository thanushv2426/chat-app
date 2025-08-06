const mongoose = require('mongoose');

const userSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true }, // unique ensures no two users can have the same email
    password: { type: String, required: true },
    // We can add more fields later, like a profile picture
    // pic: { type: String, default: 'default-avatar-url.jpg' },
  },
  {
    // timestamps will automatically add `createdAt` and `updatedAt` fields
    timestamps: true,
  }
);

// 'User' is the name of the model. Mongoose will create a collection named 'users' in the DB.
const User = mongoose.model('User', userSchema);

module.exports = User;
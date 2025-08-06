const mongoose = require('mongoose');

// This is an async function because connecting to a DB returns a promise
const connectDB = async () => {
  try {
    // We try to connect to the DB with the URI from our .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If the connection is successful, we log it to the console
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If there's an error, we log it and exit the process
    console.error(`Error: ${error.message}`);
    process.exit(1); // Exit with a failure code
  }
};

// Export the function so we can use it in our main server file
module.exports = connectDB;
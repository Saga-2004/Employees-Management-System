import mongoose from "mongoose";

const dbConnection = () => {
  mongoose
    .connect(process.env.MONGO_DB_URL)
    .then(() => {
      console.log("MongoDB Atlas Connected");
    })
    .catch((Error) => {
      console.log(Error.message);
      process.exit(1); //If MongoDB connection fails, your backend is useless.
    });
};

export default dbConnection;

// If you remove process.exit(1):

// Server will still start

// Routes will be accessible

// But DB queries will fail

// Users will see random errors

// Debugging becomes difficult

// ❌ This is bad practice in production.

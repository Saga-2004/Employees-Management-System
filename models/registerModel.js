import mongoose from "mongoose";

const registerSchea = mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "employee"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("users", registerSchea);

export default User;

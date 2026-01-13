import jwt from "jsonwebtoken";
import User from "../models/registerModel.js";

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.LOGIN_SECRET_KEY); // same secret key use karo

    const user = await User.findById(decoded.userId).select("-password"); //.select("-password") — this tells MongoDB not to include the password field in the result.

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }

    // console.log("Sending Token Data: ", user);

    req.user = user; // ab har route me req.user me user ka id mil jaega
    next();
  } catch (error) {
    res.status(401).json({
      message: error.message,
      success: false,
    });
  }
};

export default auth;

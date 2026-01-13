import TaskModel from "../models/EmployeeTaskModel.js";
import User from "../models/registerModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// For Registration
const register = async (req, res) => {
  try {
    // const data = req.body;
    const { password, confirmPassword, email, name, role } = req.body;

    if (!email || !password || !name || !role)
      return res.status(400).json({ message: "All fields required" });

    // ✅ Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ name, email, role, password: hashPassword });
    await newUser.save();
    res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      data: { name: newUser.name, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

// For Login
const login = async (req, res) => {
  try {
    console.log(req.body);

    const { email, password } = req.body;
    const isUser = await User.findOne({ email: email });

    if (!isUser) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials: Email",
      });
    }

    const verifyPassword = await bcrypt.compare(password, isUser.password);

    if (!verifyPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials: Password",
      });
    }

    const token = jwt.sign(
      {
        userId: isUser._id,
        email: isUser.email,
        name: isUser.name,
        role: isUser.role,
      },
      process.env.LOGIN_SECRET_KEY,
      { expiresIn: "4h" }
    );

    res.status(201).json({
      user: {
        id: isUser._id,
        name: isUser.name,
        email: isUser.email,
        role: isUser.role,
      },
      token,
      success: true,
      message: "User Login Successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const employee = (req, res) => {
  try {
    res.send("Hello World");
  } catch (error) {
    console.log(error.message);
  }
};

//For task adding
const taskForm = async (req, res) => {
  try {
    const data = req.body; // { title, date, assignTo, category, description }
    console.log("Task data from admin: ", req.user);

    // ✅ Step 1: Find employee using assignTo (which is email)
    const employee = await User.findOne({ email: data.assignTo });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found. Check email again.",
      });
    }

    // ✅ Step 2: Create new task with employee as owner
    const newTask = new TaskModel({
      title: data.title,
      date: data.date,
      category: data.category,
      description: data.description,
      owner: employee._id, // <--- assigned employee
    });

    await newTask.save();

    // ✅ Step 3: Send response
    res.status(201).json({
      success: true,
      message: "Task Assigned Successfully",
      assignedTo: employee.email,
      task: newTask,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

//for current user task
const getMyTasks = async (req, res) => {
  try {
    const { name, _id, role } = req.user;

    const tasks =
      role === "admin"
        ? await TaskModel.find().populate("owner", "name email")
        : await TaskModel.find({ owner: _id });

    res.status(200).json({
      ownerName: name || "Sagar",
      success: true,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params; // task ID from URL
    const { status } = req.body; // new status from frontend

    // ✅ Step 1: Find the task
    const task = await TaskModel.findById(id);

    // ✅ Step 2: Handle "not found"
    if (!task) {
      return res
        .status(404)
        .json({ success: false, message: "Task not found" });
    }

    // ✅ Step 3: Allow only the owner or admin
    if (
      String(task.owner) !== String(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    // ✅ Step 4: Update and save
    task.status = status;
    await task.save();

    // ✅ Step 5: Respond to frontend
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export { employee, updateTaskStatus, taskForm, register, login, getMyTasks };

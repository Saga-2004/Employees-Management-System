import express from "express";
import {
  employee,
  getMyTasks,
  login,
  register,
  taskForm,
  updateTaskStatus,
} from "../controller/EmployeesController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", employee);
// 👇 'auth' middleware lagao taaki req.user mile
router.post("/taskForm", auth, taskForm);
router.get("/getMyTasks", auth, getMyTasks);

router.post("/register", register);
router.post("/login", login);
router.patch("/updateTaskStatus/:id", auth, updateTaskStatus);

export default router;

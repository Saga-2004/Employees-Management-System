import mongoose from "mongoose";

const Taskschema = mongoose.Schema(
  {
    title: String,
    date: {
      type: Date,
    },
    assignTo: String,
    category: String,
    description: String,
    status: {
      type: String,
      enum: ["new", "active", "completed", "failed"],
      default: "new",
    },
    // 👇 ye field batayegi kis user ne ye task banaya
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users", // yaha 'users' likhna hai kyunki tere model ka naam "users" hai
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const TaskModel = mongoose.model("tasks", Taskschema);

export default TaskModel;

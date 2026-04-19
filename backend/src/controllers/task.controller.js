import Task from "../models/task.model.js";
import SubTask from "../models/subTask.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// POST /api/v1/tasks/:projectId
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;
  const { projectId } = req.params;

  if (!title) throw new ApiError(400, "Task title is required");

  const attachments =
    req.files?.map((file) => ({
      url: `/images/${file.filename}`,
      mimeType: file.mimetype,
      size: file.size,
      filename: file.filename,
    })) || [];

  const task = await Task.create({
    project: projectId,
    title,
    description,
    assignedTo: assignedTo || null,
    status: status || "todo",
    attachments,
    createdBy: req.user._id,
  });

  await task.populate("assignedTo", "name email");
  await task.populate("createdBy", "name email");

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

// GET /api/v1/tasks/:projectId
export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.params.projectId })
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  // Add subtask counts
  const tasksWithSubtaskCount = await Promise.all(
    tasks.map(async (task) => {
      const totalSubtasks = await SubTask.countDocuments({ task: task._id });
      const completedSubtasks = await SubTask.countDocuments({
        task: task._id,
        isCompleted: true,
      });
      return { ...task.toObject(), totalSubtasks, completedSubtasks };
    })
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, tasksWithSubtaskCount, "Tasks fetched successfully")
    );
});

// GET /api/v1/tasks/:projectId/t/:taskId
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.taskId,
    project: req.params.projectId,
  })
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!task) throw new ApiError(404, "Task not found");

  const subTasks = await SubTask.find({ task: task._id })
    .populate("createdBy", "name email")
    .sort({ createdAt: 1 });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...task.toObject(), subTasks },
        "Task fetched successfully"
      )
    );
});

// PUT /api/v1/tasks/:projectId/t/:taskId
export const updateTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, status } = req.body;

  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (assignedTo !== undefined) updateData.assignedTo = assignedTo || null;
  if (status !== undefined) updateData.status = status;

  const task = await Task.findOneAndUpdate(
    { _id: req.params.taskId, project: req.params.projectId },
    { $set: updateData },
    { new: true }
  )
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!task) throw new ApiError(404, "Task not found");

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
});

// DELETE /api/v1/tasks/:projectId/t/:taskId
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.taskId,
    project: req.params.projectId,
  });

  if (!task) throw new ApiError(404, "Task not found");

  // Delete all subtasks
  await SubTask.deleteMany({ task: req.params.taskId });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Task deleted successfully"));
});

// POST /api/v1/tasks/:projectId/t/:taskId/subtasks
export const createSubTask = asyncHandler(async (req, res) => {
  const { title } = req.body;

  if (!title) throw new ApiError(400, "Subtask title is required");

  const subTask = await SubTask.create({
    task: req.params.taskId,
    title,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, subTask, "Subtask created successfully"));
});

// PUT /api/v1/tasks/:projectId/st/:subTaskId
export const updateSubTask = asyncHandler(async (req, res) => {
  const { title, isCompleted } = req.body;

  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (isCompleted !== undefined) updateData.isCompleted = isCompleted;

  const subTask = await SubTask.findByIdAndUpdate(
    req.params.subTaskId,
    { $set: updateData },
    { new: true }
  );

  if (!subTask) throw new ApiError(404, "Subtask not found");

  return res
    .status(200)
    .json(new ApiResponse(200, subTask, "Subtask updated successfully"));
});

// DELETE /api/v1/tasks/:projectId/st/:subTaskId
export const deleteSubTask = asyncHandler(async (req, res) => {
  const subTask = await SubTask.findByIdAndDelete(req.params.subTaskId);

  if (!subTask) throw new ApiError(404, "Subtask not found");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Subtask deleted successfully"));
});

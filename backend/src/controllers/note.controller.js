import Note from "../models/note.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// POST /api/v1/notes/:projectId
export const createNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    throw new ApiError(400, "Title and content are required");
  }

  const note = await Note.create({
    project: req.params.projectId,
    title,
    content,
    createdBy: req.user._id,
  });

  await note.populate("createdBy", "name email");

  return res
    .status(201)
    .json(new ApiResponse(201, note, "Note created successfully"));
});

// GET /api/v1/notes/:projectId
export const getNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find({ project: req.params.projectId })
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, notes, "Notes fetched successfully"));
});

// GET /api/v1/notes/:projectId/n/:noteId
export const getNoteById = asyncHandler(async (req, res) => {
  const note = await Note.findOne({
    _id: req.params.noteId,
    project: req.params.projectId,
  }).populate("createdBy", "name email");

  if (!note) throw new ApiError(404, "Note not found");

  return res
    .status(200)
    .json(new ApiResponse(200, note, "Note fetched successfully"));
});

// PUT /api/v1/notes/:projectId/n/:noteId
export const updateNote = asyncHandler(async (req, res) => {
  const { title, content } = req.body;

  const note = await Note.findOneAndUpdate(
    { _id: req.params.noteId, project: req.params.projectId },
    { $set: { title, content } },
    { new: true }
  ).populate("createdBy", "name email");

  if (!note) throw new ApiError(404, "Note not found");

  return res
    .status(200)
    .json(new ApiResponse(200, note, "Note updated successfully"));
});

// DELETE /api/v1/notes/:projectId/n/:noteId
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({
    _id: req.params.noteId,
    project: req.params.projectId,
  });

  if (!note) throw new ApiError(404, "Note not found");

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Note deleted successfully"));
});

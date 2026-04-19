import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";
import User from "../models/user.model.js";
import Task from "../models/task.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// POST /api/v1/projects
export const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    throw new ApiError(400, "Project name is required");
  }

  const project = await Project.create({
    name,
    description,
    createdBy: req.user._id,
  });

  // Creator automatically becomes admin of the project
  await ProjectMember.create({
    project: project._id,
    user: req.user._id,
    role: "admin",
  });

  return res
    .status(201)
    .json(new ApiResponse(201, project, "Project created successfully"));
});

// GET /api/v1/projects
export const getProjects = asyncHandler(async (req, res) => {
  const memberships = await ProjectMember.find({ user: req.user._id }).populate(
    "project"
  );

  const projects = await Promise.all(
    memberships
      .filter((m) => m.project) // filter out any deleted projects
      .map(async (m) => {
        const memberCount = await ProjectMember.countDocuments({
          project: m.project._id,
        });
        const taskCount = await Task.countDocuments({ project: m.project._id });
        return {
          ...m.project.toObject(),
          memberCount,
          taskCount,
          role: m.role,
        };
      })
  );

  return res
    .status(200)
    .json(new ApiResponse(200, projects, "Projects fetched successfully"));
});

// GET /api/v1/projects/:projectId
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId).populate(
    "createdBy",
    "name email"
  );

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const memberCount = await ProjectMember.countDocuments({
    project: project._id,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...project.toObject(), memberCount, role: req.projectMember.role },
        "Project fetched successfully"
      )
    );
});

// PUT /api/v1/projects/:projectId
export const updateProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name) throw new ApiError(400, "Project name is required");

  const project = await Project.findByIdAndUpdate(
    req.params.projectId,
    { $set: { name, description } },
    { new: true }
  );

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, project, "Project updated successfully"));
});

// DELETE /api/v1/projects/:projectId
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.projectId);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // Cleanup associated data
  await ProjectMember.deleteMany({ project: req.params.projectId });
  await Task.deleteMany({ project: req.params.projectId });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Project deleted successfully"));
});

// GET /api/v1/projects/:projectId/members
export const getProjectMembers = asyncHandler(async (req, res) => {
  const members = await ProjectMember.find({
    project: req.params.projectId,
  }).populate("user", "name email isEmailVerified");

  return res
    .status(200)
    .json(new ApiResponse(200, members, "Members fetched successfully"));
});

// POST /api/v1/projects/:projectId/members
export const addProjectMember = asyncHandler(async (req, res) => {
  const { email, role = "member" } = req.body;

  if (!email) throw new ApiError(400, "Email is required");

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "No user found with this email");
  }

  const existingMember = await ProjectMember.findOne({
    project: req.params.projectId,
    user: user._id,
  });

  if (existingMember) {
    throw new ApiError(409, "User is already a member of this project");
  }

  const member = await ProjectMember.create({
    project: req.params.projectId,
    user: user._id,
    role,
  });

  await member.populate("user", "name email");

  return res
    .status(201)
    .json(new ApiResponse(201, member, "Member added successfully"));
});

// PUT /api/v1/projects/:projectId/members/:userId
export const updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!["admin", "project_admin", "member"].includes(role)) {
    throw new ApiError(400, "Invalid role");
  }

  const member = await ProjectMember.findOneAndUpdate(
    { project: req.params.projectId, user: req.params.userId },
    { $set: { role } },
    { new: true }
  ).populate("user", "name email");

  if (!member) {
    throw new ApiError(404, "Member not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, member, "Member role updated successfully"));
});

// DELETE /api/v1/projects/:projectId/members/:userId
export const removeProjectMember = asyncHandler(async (req, res) => {
  // Prevent self-removal if you're the only admin
  const adminCount = await ProjectMember.countDocuments({
    project: req.params.projectId,
    role: "admin",
  });

  const memberToRemove = await ProjectMember.findOne({
    project: req.params.projectId,
    user: req.params.userId,
  });

  if (!memberToRemove) {
    throw new ApiError(404, "Member not found");
  }

  if (memberToRemove.role === "admin" && adminCount === 1) {
    throw new ApiError(400, "Cannot remove the only admin of a project");
  }

  await memberToRemove.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Member removed successfully"));
});

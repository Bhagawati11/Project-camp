import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import ProjectMember from "../models/projectMember.model.js";

export const checkProjectRole = (...roles) =>
  asyncHandler(async (req, res, next) => {
    const projectId = req.params.projectId;
    const userId = req.user._id;

    if (!projectId) {
      throw new ApiError(400, "Project ID is required");
    }

    const member = await ProjectMember.findOne({
      project: projectId,
      user: userId,
    });

    if (!member) {
      throw new ApiError(403, "You are not a member of this project");
    }

    if (!roles.includes(member.role)) {
      throw new ApiError(
        403,
        "You don't have permission to perform this action"
      );
    }

    req.projectMember = member;
    next();
  });

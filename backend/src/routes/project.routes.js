import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectMembers,
  addProjectMember,
  updateMemberRole,
  removeProjectMember,
} from "../controllers/project.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { checkProjectRole } from "../middlewares/role.middleware.js";

const router = Router();

// All project routes require authentication
router.use(verifyJWT);

router.route("/").get(getProjects).post(createProject);

router
  .route("/:projectId")
  .get(checkProjectRole("admin", "project_admin", "member"), getProjectById)
  .put(checkProjectRole("admin"), updateProject)
  .delete(checkProjectRole("admin"), deleteProject);

router
  .route("/:projectId/members")
  .get(checkProjectRole("admin", "project_admin", "member"), getProjectMembers)
  .post(checkProjectRole("admin"), addProjectMember);

router
  .route("/:projectId/members/:userId")
  .put(checkProjectRole("admin"), updateMemberRole)
  .delete(checkProjectRole("admin"), removeProjectMember);

export default router;

import { Router } from "express";
import path from "path";
import multer from "multer";
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask,
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { checkProjectRole } from "../middlewares/role.middleware.js";

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/images"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    if (extname) {
      return cb(null, true);
    }
    cb(new Error("File type not allowed"));
  },
});

const router = Router();
router.use(verifyJWT);

router
  .route("/:projectId")
  .get(checkProjectRole("admin", "project_admin", "member"), getTasks)
  .post(
    checkProjectRole("admin", "project_admin"),
    upload.array("attachments", 5),
    createTask
  );

router
  .route("/:projectId/t/:taskId")
  .get(checkProjectRole("admin", "project_admin", "member"), getTaskById)
  .put(checkProjectRole("admin", "project_admin"), updateTask)
  .delete(checkProjectRole("admin", "project_admin"), deleteTask);

router
  .route("/:projectId/t/:taskId/subtasks")
  .post(checkProjectRole("admin", "project_admin"), createSubTask);

router
  .route("/:projectId/st/:subTaskId")
  .put(checkProjectRole("admin", "project_admin", "member"), updateSubTask)
  .delete(checkProjectRole("admin", "project_admin"), deleteSubTask);

export default router;

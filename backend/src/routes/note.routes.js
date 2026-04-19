import { Router } from "express";
import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "../controllers/note.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { checkProjectRole } from "../middlewares/role.middleware.js";

const router = Router();
router.use(verifyJWT);

router
  .route("/:projectId")
  .get(checkProjectRole("admin", "project_admin", "member"), getNotes)
  .post(checkProjectRole("admin"), createNote);

router
  .route("/:projectId/n/:noteId")
  .get(checkProjectRole("admin", "project_admin", "member"), getNoteById)
  .put(checkProjectRole("admin"), updateNote)
  .delete(checkProjectRole("admin"), deleteNote);

export default router;

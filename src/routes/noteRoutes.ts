import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  createNote,
  listNotes,
  updateNote,
  deleteNote,
  createNoteValidators,
  listNotesValidators,
  updateNoteValidators,
} from "../controllers/noteController";

const router = Router();

router.post("/", authMiddleware, createNoteValidators, createNote);
router.get("/", authMiddleware, listNotesValidators, listNotes);
router.put("/:id", authMiddleware, updateNoteValidators, updateNote);
router.delete("/:id", authMiddleware, updateNoteValidators, deleteNote);

export default router;



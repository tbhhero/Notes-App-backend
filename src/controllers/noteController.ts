import { Request, Response } from "express";
import { body, param, query, validationResult } from "express-validator";
import Note from "../models/Note";

export const createNoteValidators = [
  body("title").isString().trim().isLength({ min: 1 }).withMessage("Title is required"),
  body("description").isString().trim().isLength({ min: 1 }).withMessage("Description is required"),
];

export const updateNoteValidators = [
  param("id").isMongoId(),
  body("title").optional().isString().trim().isLength({ min: 1 }),
  body("description").optional().isString().trim().isLength({ min: 1 }),
];

export const listNotesValidators = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("search").optional().isString().trim(),
];

export async function createNote(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const userId = req.userId as string;
    const { title, description } = req.body as { title: string; description: string };
    const note = await Note.create({ user: userId, title, description });
    return res.status(201).json(note);
  } catch (err) {
    return res.status(500).json({ message: "Failed to create note" });
  }
}

export async function listNotes(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const userId = req.userId as string;
    const page = (req.query.page as any) || 1;
    const limit = (req.query.limit as any) || 10;
    const search = (req.query.search as string) || "";

    const filter: any = { user: userId };
    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const [items, total] = await Promise.all([
      Note.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Note.countDocuments(filter),
    ]);

    return res.json({ items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch notes" });
  }
}

export async function updateNote(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const userId = req.userId as string;
    const { id } = req.params as { id: string };
    const { title, description } = req.body as { title?: string; description?: string };

    const note = await Note.findOneAndUpdate(
      { _id: id, user: userId },
      { $set: { ...(title ? { title } : {}), ...(description ? { description } : {}) } },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    return res.json(note);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update note" });
  }
}

export async function deleteNote(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const userId = req.userId as string;
    const { id } = req.params as { id: string };
    const deleted = await Note.findOneAndDelete({ _id: id, user: userId });
    if (!deleted) return res.status(404).json({ message: "Note not found" });
    return res.json({ message: "Note deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete note" });
  }
}



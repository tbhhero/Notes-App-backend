import { Request, Response } from "express";
import { body, validationResult } from "express-validator";
import User from "../models/User";

export const updateProfileValidators = [
  body("name").optional().isString().trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email").optional().isEmail().withMessage("Valid email required").normalizeEmail(),
];

export async function getProfile(req: Request, res: Response) {
  try {
    const userId = req.userId as string;
    const user = await User.findById(userId).select("name email createdAt updatedAt");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
}

export async function updateProfile(req: Request, res: Response) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  try {
    const userId = req.userId as string;
    const { name, email } = req.body as { name?: string; email?: string };

    if (email) {
      const dup = await User.findOne({ email, _id: { $ne: userId } });
      if (dup) return res.status(409).json({ message: "Email already in use" });
    }

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: { ...(name ? { name } : {}), ...(email ? { email } : {}) } },
      { new: true, projection: { name: 1, email: 1, createdAt: 1, updatedAt: 1 } }
    );

    if (!updated) return res.status(404).json({ message: "User not found" });

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update profile" });
  }
}



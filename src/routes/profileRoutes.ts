import { Router } from "express";
import { getProfile, updateProfile, updateProfileValidators } from "../controllers/profileController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authMiddleware, getProfile);
router.put("/", authMiddleware, updateProfileValidators, updateProfile);

export default router;



import { Router } from "express";
import { login, register, loginValidators, registerValidators } from "../controllers/authController";

const router = Router();

router.post("/register", registerValidators, register);
router.post("/login", loginValidators, login);

export default router;



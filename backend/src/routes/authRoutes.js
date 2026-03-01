import express from "express";
import { login, me } from "../controllers/authController.js";
import { loginValidator } from "../validators/authValidators.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/login", loginValidator, validateRequest, login);
router.get("/me", protect, me);

export default router;


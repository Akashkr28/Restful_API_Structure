import { Router } from "express";
import * as controller from "./auth.controller.js"
import RegisterDto from "./dto/register.dto.js"
import validate from "../../common/middleware/validate.middleware.js"


const router = Router()

router.post("/register", validate(RegisterDto), controller.register)
router.post("/login", validate(LoginDto), controller.login)
router.post("/logout", authenticate, controller.logout)
router.get("/me", authenticate, controller.getMe)


export default router
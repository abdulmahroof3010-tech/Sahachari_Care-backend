import { Router } from "express";
import validate from "../middleware/validate.js";
import registerValidation from "../validator/registerValidation.js";
import loginValidation from "../validator/loginValidation.js";
import authMiddleware from "../middleware/authmiddleware.js";
import { registerController,verifyOtpController,
         resendOtpController,loginController,
         logoutController,forgotPasswordController,
        VerifyOtpForgotController,resetPasswordController,getUserController, 
        googleAuthController} from "../controllers/user/authController.js";
import tokenRegenerator from "../service/tokenRegenerator.js";


const route=Router();

route.post("/register",validate(registerValidation),registerController);
route.post("/google",googleAuthController)
route.post("/verify-otp",verifyOtpController);
route.post("/resend-otp",resendOtpController);
route.post("/login",validate(loginValidation),loginController);
route.post("/refresh-token",tokenRegenerator);
route.post("/forgot-password",forgotPasswordController);
route.post("/verify-forgot-otp",VerifyOtpForgotController);
route.post("/reset-password",resetPasswordController);
route.post("/logout",logoutController);
route.get("/getUser",authMiddleware,getUserController)


export default route





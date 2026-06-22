import { createDonation,verifyDonation } from "../controllers/user/genralContribution.js";
import { Router } from "express";
import authMiddleware from "../middleware/authmiddleware.js";

const route=Router();

route.post("/create",authMiddleware,createDonation);
route.post("/verify",authMiddleware,verifyDonation);

export default route


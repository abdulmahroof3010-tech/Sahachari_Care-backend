import { Router } from "express";
import { createRequest,getRequest,cancelRequest } from "../controllers/user/equipmentRequestController.js";
import authMiddleware from "../middleware/authmiddleware.js";

const route=Router();


route.post("/",authMiddleware,createRequest);
route.get("/",authMiddleware,getRequest)
route.patch("/cancel/:id",authMiddleware,cancelRequest);

export default route;


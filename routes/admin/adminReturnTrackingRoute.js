import { Router } from "express";
import { getReturnTracking,getReturnDetails,markReturned,getReturnStats } from "../../controllers/admin/adminReturnController.js";
import isAdmin from "../../middleware/isAdmin.js";

const route =Router();

route.get("/stats",isAdmin,getReturnStats);
route.get("/",isAdmin,getReturnTracking);
route.get("/:id",isAdmin,getReturnDetails);
route.patch("/:id/return",isAdmin,markReturned);

export default route

import { approveRequest, confirmTaken, createRequest,getAllRequest,getApprovedRequest,rejecteRequest,requestStatc } from "../../controllers/admin/adminRequestController.js";
import { Router } from "express";
import isAdmin from "../../middleware/isAdmin.js";

const route=Router();

route.get("/",isAdmin,getAllRequest);
route.post("/create",isAdmin,createRequest);
route.get("/statc",isAdmin,requestStatc);
route.patch("/:id/approve",isAdmin,approveRequest);
route.patch("/:id/reject",isAdmin,rejecteRequest);
route.get("/approved",isAdmin,getApprovedRequest);
route.patch("/:id/taken",isAdmin,confirmTaken)

export default route;

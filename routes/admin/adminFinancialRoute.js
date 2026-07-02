import { Router } from "express";
import { getFinancialRecord,getFinancialSummary } from "../../controllers/admin/adminfinancialController.js";
import isAdmin from "../../middleware/isAdmin.js";

const route=Router();

route.get("/",isAdmin,getFinancialRecord);
route.get("/stats",isAdmin,getFinancialSummary);


export default route;
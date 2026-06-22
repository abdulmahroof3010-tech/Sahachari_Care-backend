import {Router} from "express"
import { getDashboardData } from "../../controllers/admin/dashboardController.js";
import isAdmin from "../../middleware/isAdmin.js";


const route=Router();

route.get("/",isAdmin,getDashboardData);

export default route


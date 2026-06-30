import { Router } from "express";

import { getContribution,getContributionStats } from "../../controllers/admin/adminGeneralContributionController.js";
import isAdmin from "../../middleware/isAdmin.js";


const route=Router();

route.get("/general",isAdmin,getContribution);
route.get("/general/stats",isAdmin,getContributionStats);


export default route;

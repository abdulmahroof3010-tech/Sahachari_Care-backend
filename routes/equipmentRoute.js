import { Router } from "express";

import { getAllEquipment,getEquipmentById,getCategories} from "../controllers/user/equipmentController.js";
import { getEquipmentAvailability } from "../controllers/user/equipmentAvailablity.js";


const route=Router();

route.get("/",getAllEquipment);
route.get("/categories",getCategories)
route.get("/:id/availability",getEquipmentAvailability);
route.get("/:id",getEquipmentById);

export default route
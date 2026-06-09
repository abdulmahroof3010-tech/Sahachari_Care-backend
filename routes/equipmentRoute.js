import { Router } from "express";

import { getAllEquipment,getEquipmentById } from "../controllers/user/equipmentController.js";


const route=Router();

route.get("/",getAllEquipment);
route.get("/:id",getEquipmentById);

export default route
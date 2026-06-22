import { addEquipment ,adminGetEquipment,getSpecificEquipment,editEquipment,getEquipmentStats,getCategories} from "../../controllers/admin/adminEquipmentController.js";

import { Router } from "express";
import { upload } from "../../middleware/multer.js";

const route=Router();

route.get("/",adminGetEquipment);
route.get("/stats",getEquipmentStats);
route.get("/category",getCategories)
route.get("/:id",getSpecificEquipment)
route.post("/",upload.single("image"),addEquipment);
route.put("/:id",upload.single("image"),editEquipment);

export default route;


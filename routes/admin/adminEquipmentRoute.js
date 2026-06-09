import { addEquipment } from "../../controllers/admin/adminEquipmentController.js";

import { Router } from "express";
import { upload } from "../../middleware/multer.js";

const route=Router();


route.post("/",upload.single("image"),addEquipment);

export default route;


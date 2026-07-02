import {Router} from "express";
import { getAllUsers,blockUser } from "../../controllers/admin/adminUserController.js";
import isAdmin from "../../middleware/isAdmin.js";

const route=Router();

route.get("/",isAdmin,getAllUsers);
route.patch("/:id/block",isAdmin,blockUser);

export default route
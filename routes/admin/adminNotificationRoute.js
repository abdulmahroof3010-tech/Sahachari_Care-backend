import { Router } from "express";
import { getAllNotification ,markAsRead, unReadNotificationCount} from "../../controllers/admin/adminNotificationController.js";
import isAdmin from "../../middleware/isAdmin.js";


const route=Router();

route.get("/",isAdmin,getAllNotification);
route.patch("/:id/read",markAsRead);
route.get("/unReadcount",isAdmin,unReadNotificationCount);


export default route;
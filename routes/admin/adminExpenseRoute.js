import { Router } from "express";
import { getExpense ,addExpense,editExpense,deleteExpense } from "../../controllers/admin/adminExpenseController.js";
import isAdmin from "../../middleware/isAdmin.js";

const route= Router();

route.get("/",isAdmin,getExpense);
route.post("/",isAdmin,addExpense);
route.put("/:id",isAdmin,editExpense);
route.delete("/:id",isAdmin,deleteExpense);

export default route


import cron from "node-cron";
import { checkReturnReminder ,overDueReminder} from "../service/reminderService.js";

cron.schedule("0 8 * * *",async()=>{
    console.log("Running reminder cron..");
    await checkReturnReminder();
    await overDueReminder();
})

console.log("Reminder cron initalized");


import cron from "node-cron";
import notificationModel from "../models/Notification.js";

cron.schedule("0 8 * * *",async()=>{
    try{
        const sixMontsAgo=new Date();

        sixMontsAgo.setMonth(sixMontsAgo.getMonth()-6);

        const result=await notificationModel.deleteMany({
            createdAT:{
                $lt:sixMontsAgo,
            }
        });
         console.log(
      `${result.deletedCount} old notifications deleted.`
    );
    }catch(e){
        console.log(e)
    }
})
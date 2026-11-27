import equipmentRequestModel from "../models/EquipmentRequestModel.js";
import { sendEmail } from "./emailService.js";

export const checkReturnReminder=async()=>{
    try{
         const today=new Date();
         const tomorrow=new Date(today);

         tomorrow.setDate(today.getDate()+1)

         const startOfTomorrow=new Date(tomorrow);
         startOfTomorrow.setHours(0, 0, 0, 0);
         const endOfTomorrow = new Date(tomorrow);
         endOfTomorrow.setHours(23,59,59,999);

         const requests=await equipmentRequestModel.find({
            status:"taken",
            expectedReturnDate:{
                $gte:startOfTomorrow,
                $lte:endOfTomorrow,
            }
         }).populate("userId", "name email")  .populate("equipmentId", "name");

         console.log("requests based on the tomorrow :",requests)

         if (requests.length === 0) {
           console.log("No reminders for tomorrow.");
               return;
        }

        for(const request of requests){
            try{

                await sendEmail({
                    to:request.userId.email,
                    subject:"Equipment Return Reminder",
                    template:"equipments/returnReminder",
                    data:{
                        userName:request.userId.name,
                        equipmentName:request.equipmentId.name,
                        takenDate:new Date(request.takenDate).toLocaleDateString("en-IN"),
                        expectedReturnDate: new Date( request.expectedReturnDate).toLocaleDateString("en-IN")
                        
                        
                    }
                })
                console.log(`Reminder sent to ${request.userId.email}`);
            }catch(e){
                console.error( `Failed to send reminder to ${request.userId.email}`, e);
            }

        }     
    }catch(e){
        console.log(e)
    }
}


export const overDueReminder=async()=>{
    try{
        const today=new Date();
        

        const startOfToday=new Date(today);
        startOfToday.setHours(0,0,0,0);

        const oneMonthAgo = new Date(startOfToday); 
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

        const requests=await equipmentRequestModel.find({status:"taken",expectedReturnDate:{
           $gte: oneMonthAgo, $lt: startOfToday,
        }}).populate("userId", "name email").populate("equipmentId", "name");

        if (requests.length === 0) {
             console.log("No overdue requests.");
                return;
        }

        for(const request of requests){
            try{
                await sendEmail({
                    to:request.userId.email,
                    subject:"Equipment Return Overdue",
                    template:"equipments/overdueReminder",
                    data:{
                        userName:request.userId.name,
                        equipmentName:request.equipmentId.name,
                        takenDate:new Date(request.takenDate).toLocaleDateString("en-IN"),
                        expectedReturnDate: new Date(request.expectedReturnDate ).toLocaleDateString("en-IN")
                    
                    }
                })
                console.log(`Overdue reminder sent to ${request.userId.email}`)
            }catch(e){
                 console.error( `Failed to send overdue reminder to ${request.userId.email}`, e);
            }

        }

    }catch(e){
         console.log(e)
    }
}
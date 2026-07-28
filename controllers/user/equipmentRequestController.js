import equipmentRequestModel from "../../models/EquipmentRequestModel.js";
import equipmentModel from "../../models/EquipmentModel.js";
import userModel from "../../models/UserModel.js";
import { sendEmail } from "../../service/emailService.js";
import notificationModel from "../../models/Notification.js";






    export const createRequest=async(req,res)=>{
        try{
            console.log("front endsend form:",req.body);
            const {equipmentId,patientName,phoneNumber,address,reason, expectedReturnDate}=req.body;

            if(!equipmentId || !patientName || !address  || !expectedReturnDate){
                return res.status(400).json({success:false,message:"All fields are required"})
            }

            const equipment =await equipmentModel.findById(equipmentId);

            if(!equipment){
                return res.status(404).json({success:false,message:"Equipment not found"})
            }
            
            const user=await userModel.findById(req.user.userId);

            if(!user){
                return res.status(404).json({success:false,message:"User not found"})
            }

            if (!user.phoneNumber && phoneNumber) {
    user.phoneNumber = phoneNumber;
}
        if(!user.address){
            user.address=address;
        }
        await user.save();
        
            const existingRequest=await equipmentRequestModel.findOne({
                userId:user._id,
                equipmentId,
                status:{
                    $in:["pending","approved","taken"]
                }
            })

            if(existingRequest){
                return res.status(400).json({success:false,message:"You already have an active  request for this equipment"})
            }
        const requestId=`REQ-${Date.now()}`;

            const request =await equipmentRequestModel.create({
                userId:user._id,
                equipmentId,
                patientName,
                reason,
                address,
                phoneNumber,
                expectedReturnDate,
                requestDate:new Date(),
                status:"pending",
                requestId:requestId
            });

           const notification= await notificationModel.create({
                title:"New Equipment Request",
                message:`${user.name} requested ${equipment.name}`,
                type:"request",
                requestId:request._id,
            })

            const io=req.app.get("io");
            io.emit("new-notification",notification)
    try {
        await sendEmail({
            to: process.env.EMAIL_NAME,
            subject: "New Equipment Request",
            template: "equipments/newRequest",
            data: {
                requestId: request.requestId,
                patientName: request.patientName,
                equipmentName: equipment.name,
                phoneNumber: phoneNumber,
                requestDate: request.requestDate.toLocaleDateString("en-IN")
            }
        });
    } catch (error) {
        console.error("Email sending failed:", error);
    }

            res.status(201).json({success:true,message:"Request Submitted Successfully",request})



        }catch(e){
            res.status(500).json({success:false,message:"Internal server error"})

        }
    }



export const getRequest=async(req,res)=>{
    try{
        
        const requests=await equipmentRequestModel.find({userId:req.user.userId}).populate("equipmentId","name image category availableStock").sort({createdAt:-1});

        const updatedRequests = requests.map((request) => ({
      ...request.toObject(),
      mapLink:
        request.status === "approved"
          ? process.env.OFFICE_MAP_LINK
          : null,
    }));

        res.status(200).json({success:true,requests:updatedRequests})

    }catch(e){
        res.status(500).json({success:false,message:"Internal server error"})

    }
}


export const cancelRequest=async(req,res)=>{
    try{

        const request =await equipmentRequestModel.findOne({
        _id:req.params.id,
        userId:req.user.userId,
        });

        if(!request){
            return res.status(404).json({success:false,message:"Request not found"})
        }

        if(request.status !== "pending"){
            return res.status(400).json({success:false,message:"Only pending request can be cancelled"})
        }

        request.status="cancelled";

        await request.save()

        console.log(request)

        res.status(200).json({success:true,message:"Request Cancelled successfully"})

    }catch(e){

        res.status(500).json({success:false,message:"Internal server error"})

    }
}
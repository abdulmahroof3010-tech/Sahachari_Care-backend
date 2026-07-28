import notificationModel from "../../models/Notification.js";


export const getAllNotification=async(req ,res)=>{
    try{
        const {isRead}=req.query;

        let filter={};

        if(isRead==="true"){
            filter.isRead=true
        }
        if(isRead==="false"){
            filter.isRead=false
        };

       const notifications=await notificationModel.find(filter).sort({createdAt:-1});

       
       res.status(200).json({success:true,notifications})
    }catch(e){
        res.status(500).json({success:false,message:"internal server error"})
    }
}


export const markAsRead=async(req,res)=>{
    try{

        const {id}=req.params;

        const notification=await notificationModel.findByIdAndUpdate(id,
            {isRead:true},{new:true}
        );

        if(!notification){
            return res.status(404).json({success:false,message:"Notification  not found"})
        }

        res.status(200).json({success:true,notification})

    }catch(e){
        res.status(500).json({success:false,message:"Internal server error"})

    }
}

export const unReadNotificationCount=async(req,res)=>{
    try{
          const count=await notificationModel.countDocuments({isRead:false})

          res.status(200).json({success:true,count})
    }catch(e){
        res.status(500).json({success:false,message:"Internal server error"})
    }
    
}
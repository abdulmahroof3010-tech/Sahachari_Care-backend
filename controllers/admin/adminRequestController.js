import { populate } from "dotenv";
import equipmentModel from "../../models/EquipmentModel.js";
import equipmentRequestModel from "../../models/EquipmentRequestModel.js";

export const createRequest=async(req ,res)=>{
    try{
        const {patientName,phoneNumber,address,equipmentId,expectedReturnDate,
             reason,handOverImmediately,providedBy,takenBy}
             =req.body;

           const equipment=await equipmentModel.findById(equipmentId);

        if(!equipment){
            return res.status(404).json({success:false,message:"Equipment not found"})
        }

        if(equipment.availableStock<=0){
            return res.status(400).json({success:false,message:"Equipment is unavailable"})
        }


        const requestData={
            patientName,
            phoneNumber,
            address,
            equipmentId,
            expectedReturnDate,
            reason,

        }
        if (handOverImmediately && (!providedBy || !takenBy)) {
  return res.status(400).json({
    success: false,
    message: "Provided By and Taken By are required",
  });
}

        if(handOverImmediately){
            requestData.status="taken";
            requestData.takenDate=new Date();
            requestData.providedBy=providedBy;
            requestData.takenBy=takenBy;
        }else{
            requestData.status="pending"
        }
       requestData.requestId=`REQ-${Date.now()}`;

        const request=await equipmentRequestModel.create(requestData);

        if(handOverImmediately){
            equipment.availableStock-=1;
            await equipment.save();
        }


            
        res.status(201).json({success:true,message:"Request created succfully",request})
        

    }catch(e){

        res.status(500).json({success:false,message:"Internal server error"})

    }
}

export const getAllRequest=async(req,res)=>{
    try{
        const {status,page,limit,search}=req.query

        let filter={};

        if(status){
            filter.status=status
        }

        if(search){
            filter.$or=[
                {requestId:{$regex:search,$options:"i"}},
                {patientName:{$regex:search,$options:"i"}}
            ]
        }

        const pageNumber=Number(page) >0 ?Number(page) :1;
        const limitValue=Number(limit)>0?Number(limit):6;
        const skip=(pageNumber-1)*limitValue

        const requests=await equipmentRequestModel.find(filter).populate("equipmentId", "name category").populate("userId","phoneNumber address").skip(skip).limit(limitValue).sort({createdAt:-1}).lean();
 
       

        const total=await equipmentRequestModel.countDocuments(filter);

        res.status(200).json({success:true,requests,total,currentPage:pageNumber,totalPage:Math.ceil(total/limitValue)})

 }catch(e){
    res.status(500).json({message:"internal server error"})
 }
}

export const requestStatc=async(req,res)=>{
    try{
        
        const totalRequest=await equipmentRequestModel.countDocuments()

        const totalPending=await equipmentRequestModel.countDocuments({status:"pending"});

        const approvedRequest=await equipmentRequestModel.countDocuments({status:"approved"});

        const rejectedRequest=await equipmentRequestModel.countDocuments({status:"rejected"});

        res.status(200).json({success:true,totalPending,totalRequest,approvedRequest,rejectedRequest})
    }catch(e){
        res.status(500).json({message:"Internal server error"})
    }
}


export const approveRequest=async(req,res)=>{
    try{
       const {id}=req.params;
        const {pickupDate,pickupTime}=req.body;

        if(!pickupDate || !pickupTime){
            return res.status(400).json({success:false,message:"PickupTime and Date is requeired"})
        }

        const request=await equipmentRequestModel.findById(id);

        if(!request){
            return res.status(404).json({success:false,message:"request is not found"})
        }

        if(request.status !=="pending"){
            return res.status(400).json({success:false,message:"Only pending requests can be approved "})
        }

        request.status="approved";
        request.pickupDate=pickupDate;
        request.pickupTime=pickupTime;
        request.approvedDate=new Date();

        await request.save();

        res.status(200).json({success:true,message:"Request approved successfully"})

    }catch(e){
      res.status(500).json({success:false,message:"internal server error"})


    }
}


export const rejecteRequest=async(req,res)=>{
    try{
        const {id}=req.params;
        const {reason}=req.body;

        const request=await equipmentRequestModel.findById(id);

        if(!request){
            return res.status(404).json({success:false,message:"reques is not found"})
        }

        if(request.status !=="pending"){
              return res.status(400).json({success:false,message:"Only pending requests can be rejected "})
        }

        request.status="rejected"
        request.rejectionReason=reason;

        await request.save();

        res.status(200).json({success:true,message:"Request is Rejected successfully"})
    }catch(e){
        res.status(500).json({success:false,message:e.message})
    }
}






import userModel from "../../models/UserModel.js";


export const getAllUsers=async(req ,res)=>{
    try{
        const {search="",page=1,limit=7,status="all"}=req.query;

        const filter={role:"user",};

        if(search){
            filter.name={$regex:search,$options:"i"}
        }

        if(status==="active"){
            filter.isBlocked=false
        }

        if(status==="blocked"){
            filter.isBlocked=true
        }
         const skip = (Number(page) - 1) * Number(limit);

         const totalUsers=await userModel.countDocuments(filter);

         const users=await userModel.find(filter).sort({createdAt:-1}).skip(skip).limit(Number(limit));

         const total=await userModel.countDocuments({role:"user"});
         const active=await userModel.countDocuments({role: "user",isBlocked:false});
         const blocked=await userModel.countDocuments({role: "user",isBlocked:true});

         res.status(200).json({success:true,users,statistics:{
            total,
            active,
            blocked,
         },totalUsers,
         currentPage:Number(page),
         totalPages: Math.ceil(totalUsers / limit),
        })

    }catch(e){
        res.status(500).json({success:false,message:"internal server error"})
    }
}

export const blockUser=async(req ,res)=>{
    try{
        const {id}=req.params;

        const user=await userModel.findById(id);

        if(!user){
            return res.status(404).json({success:false,message:"User is not found"})
        }
        
        user.isBlocked=!user.isBlocked;
        await user.save();

        res.status(200).json({success:true,message:user.isBlocked?"user blocked successfully":"User unblocked successfully"})
    }catch(e){
        res.status(500).json({success:false,message:"Internal server error"})
    }
}
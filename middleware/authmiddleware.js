import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
import userModel from "../models/UserModel.js";


const authMiddleware=async(req,res,next)=>{

    try{
        const token=req.cookies?.Access_Token;
        console.log("token",token)

        if(!token){
            return res.status(401).json({message:"Unauthorized ,pleace  login first"})
        }
        console.log("jwt verify",jwt.verify(token,process.env.ACCESSTOKEN_KEY))
        const decode=jwt.verify(token,process.env.ACCESSTOKEN_KEY);
        console.log("decoded data",decode)

        const user=await userModel.findById(decode.Id);
    

        if(!user){
            return res.status(401).json({message:"User not found"})
        }

        if(user.isBlocked){
            return res.status(403).josn({message:"Access denied,try after some times"})
        }
         
        req.user={
            email:user.email,
            userId:user._id,
            role:user.role,
            isBlocked:user.isBlocked
        };

        next()

    }catch(e){
        res.status(401).json({message:"Potect route issue",error:e.message})

    }
}

export default authMiddleware
import jwt from "jsonwebtoken"
import userModel from "../models/UserModel.js"
import dotenv from "dotenv";
dotenv.config()

const isAdmin=async(req ,res,next)=>{
    try{
        console.log("access otken :",req.cookies.Access_Token)
        let token=req.cookies?.Access_Token;
        
        if(!token){
        return res.status(401).json({message:"Unauthorized, please login first"})
        }
        
        const decode=jwt.verify(token,process.env.ACCESSTOKEN_KEY);
        console.log("decoded:",decode)
        const admin=await userModel.findById(decode.Id);
        console.log("admin ",admin)
        if(!admin){
            return res.status(401).json({message:"Admin not found"})
        }

        if(admin.role !== "admin"){
            return res.status(401).json({message:"Access deined,Admin Only"})
        }

        next();
    }catch(e){
         console.error("isAdmin middleware error:", e);
        res.status(500).json({message:"internal server error"})
    }
}

export default isAdmin
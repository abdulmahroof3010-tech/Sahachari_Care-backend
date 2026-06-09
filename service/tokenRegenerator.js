import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config();

const tokenRegenerator=(req,res)=>{
    try{
        let token=req.cookies?.Refresh_Token;

        if(!token){
            return res.status(401).json({message:"No Refresh Token Founded"})
        }

        const decode=jwt.verify(token.process.env.REFRESHTOKEN_KEY);
 
        const role=decode.role ?? decode.user;

        const AccessToken=jwt.sign({email:decode.email,Id:decode.Id,role},process.env.ACCESSTOKEN_KEY,{expiresIn:"7d"});
         const RefreshToken=jwt.sign({email:decode.email,Id:decode.Id,role},process.env.REFRESHTOKEN_KEY,{expiresIn:"7d"});

         res.cookies("Access_Token",AccessToken,{secure:false,sameSite:"lax",httpOnly:true})
         .cookies("Refresh_Token",RefreshToken,{secure:false,sameSite:"lax",httpOnly:true})
         .json({message:"Successfuly Regenrator Access Token"})

    }catch(e){
        res.status(401).json({message:"Refresh Token expired"})
    }
}

export default tokenRegenerator;
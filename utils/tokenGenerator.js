import jwt from "jsonwebtoken"
import dotenv from "dotenv"
dotenv.config()
const buildPayload=(email,userId,role)=>({
    email,
    Id:userId,
    role,
    
});

const generateToken=(email,userId,role)=>{
    const payload=buildPayload(email,userId,role);

    const AccessToken=jwt.sign(payload,process.env.ACCESSTOKEN_KEY,{expiresIn:"1d"});

    const RefreshToken=jwt.sign(payload,process.env.REFRESHTOKEN_KEY,{expiresIn:"20m"});

    return {AccessToken,RefreshToken}
};

export default generateToken;
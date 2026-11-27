import userModel from "../../models/UserModel.js";
import bcrypt from "bcrypt"
import {client} from  "../../config/redis.js"
import { sendOtp, verifyOtp } from "../../service/otpGenerator.js";
import generateToken from "../../utils/tokenGenerator.js";
import { clientG } from "../../config/googleClinet.js";

export const registerController=async(req,res)=>{
   
    try{
        const {name,email,phoneNumber,password}=req.body;

        const isExist=await userModel.findOne({email});

        if(isExist){
            return res.status(409).json({message:"User Already exist"})

        }

        const hasedPassword=await bcrypt.hash(password,10);

        await client.set(`register:${email}`,JSON.stringify({name,email,phoneNumber,password:hasedPassword}),{EX:900});

        const formattedPhoneNumber = `91${phoneNumber}`;

        const result=await sendOtp(email,"register",formattedPhoneNumber);

        if(!result.success){
            return res.status(400).json({message:"Failed to send Otp"});
        }

        res.status(200).json({message:"OTP sent to WhatsApp successfully"})

  }catch(e){
    res.status(500).json({message:"server error"})

    }
};

export const verifyOtpController=async(req,res)=>{
    try{
        const {email,otp}=req.body;

        if(!email || !otp){
            return res.status(400).json({message:"Email and otp are required"})
        }

        const result=await verifyOtp(email,otp,"register");

        if(!result.success){
            if(result.message === "OTP expired"){
            return res.status(401).json({message :"OTP expired"});

        }
        if(result.message ==="Invalid OTP"){
            return res.status(401).json({message:"Invalid OTP"})
        }
        return res.status(400).json({message:"verification failed"})
    }

    const userData=await client.get(`register:${email}`);

    if(!userData){
        return res.status(400).json({message:"Registration expired"})
    }

    const {name ,phoneNumber,password}=JSON.parse(userData);

    const newUser=await userModel.create({
        name,
        email,
        phoneNumber,
        password
    })

    await client.del(`register:${email}`);

    const {AccessToken,RefreshToken}=generateToken(newUser.email,newUser._id,newUser.role);

    res.status(201)
    .cookie("Access_Token",AccessToken,{secure:false,sameSite:"lax",httpOnly:true})
    .cookie("Refresh_Token",RefreshToken,{secure:false,sameSite:"lax",httpOnly:true})
    .json({message:"User created successfully"})


    }catch(e){
        res.status(500).json({message:"Server Error"})

    }
}


export const resendOtpController=async(req,res)=>{
    try{

        const {email}=req.body;

        if(!email){
            return res.status(400).json({message:"email is requied"})
        }

        const pendingUser = await client.get(`register:${email}`);

        if (!pendingUser) { 
            return res.status(400).json({ message: "Registration expired. Please register again." });
         
        
        }

        const { phoneNumber } = JSON.parse(pendingUser);

        const result=await sendOtp(email,"register",phoneNumber);

        if(!result.success){
            return res.status(500).json({message:"Failed to send OTP"})
        }
        res.status(200).json({message:"OTP send successfully"})

    }catch(e){
        res.status(500).json({message:"server error"})

    }
}


export const loginController=async(req,res)=>{
    try{
        console.log("from data",req.body)
        const {email,password}=req.body;

        const isUser=await userModel.findOne({email}).select("+password");

        if(!isUser){
            return res.status(400).json({message:"Invalid email or password"})
        }

        if(isUser.isBlocked){
            return res.status(403).json({message:"Access denied,Please try again later"})
        }

        const isValid=await bcrypt.compare(password,isUser.password);

        if(!isValid){
            return res.status(401).json({message:"Invalid email or password"})
        }

        const {AccessToken,RefreshToken}=generateToken(isUser.email,isUser._id,isUser.role);

        res.status(200).cookie("Access_Token",AccessToken,{secure:false,sameSite:"lax",httpOnly:true})
        .cookie("Refresh_Token",RefreshToken,{secure:false,sameSite:"lax",httpOnly:true})
        .json({message:"login Successfully",role:isUser.role,name:isUser.name,email:isUser.email})

    }catch(e){

        res.status(500).json({message:e.message})
    }
}


export const forgotPasswordController=async(req,res)=>{
  try{
    const {email}=req.body;

    const isUser=await userModel.findOne({email});

    if(!isUser){
      return res.status(404).json({message:"User Not found"})
    }

    const result=await sendOtp(email,"forgot",isUser.phoneNumber)

    if(!result.success){
      return res.status(400).json({message:"Failed to send Otp"})
    }

    res.status(200).json({message:"OTP sent to email successfully"})

  }catch(e){
    res.status(500).json({message:"internal server error"})

  }
}

export const VerifyOtpForgotController=async(req,res)=>{
    console.log("vefication otp:",req.body)
    try{

        const {email,otp}=req.body;
        console.log(email)
        if(!email || !otp){
            return res.status(400).json({message:"email and otp is required"})
        }

        const result=await verifyOtp(email,otp,"forgot");
          console.log(result)
         if(!result.success){
            if(result.message === "OTP expired"){
            return res.status(410).json({message :"OTP expired"});

        }
        if(result.message ==="Invalid OTP"){
            return res.status(401).json({message:"Invalid OTP"})
        }
        return res.status(400).json({message:"verification failed"})
    }

    await client.set(`forgot:verified:${email}`,"true",{EX:300})

    

    res.status(200).json({message:"OTP verified successfully"})

    }catch(e){
        res.status(500).json({message:"Internal server error"})

    }
}

export const resetPasswordController=async(req,res)=>{
    try{
        const {email,newPassword}=req.body;

        if(!email || !newPassword){
            return res.status(400).json({message:"Email and password are required"})
        }

        const isValid=await userModel.findOne({email});

        if(!isValid){
            return res.status(404).json({message:"user is not found"})
        }

        const verified=await client.get(`forgot:verified:${email}`);

        if(!verified){
            return res.status(401).json({message:"OTP verification required"})
        }

        const hashedPassword=await bcrypt.hash(newPassword,10);

        await userModel.updateOne({email},{$set:{password:hashedPassword}});
     
        await client.del(
                `forgot:verified:${email}`
                   );

        
        res.status(200).json({message:"password reset successfully"})

    }catch(e){
        res.status(500).json({message:"Internal server error"})

    }
}



export const logoutController=async(req,res)=>{
    try{
        res.clearCookie("Access_Token",{sameSite:"lax",httpOnly:true,secure:false})
        .clearCookie("Refresh_Token",{sameSite:"lax",httpOnly:true,secure:false})
        .status(200).json({message:"Logout successful"})

    }catch(e){
        res.status(500).json({message:"Logout error"})

    }
}

export const getUserController=async(req,res)=>{
    try{
       console.log("request form get user by google:",req.user)
        if(!req.user){
            return res.status(403).json({message:"Unauthorized"})

        }
  
        const userData=await userModel.findById({_id:req.user.userId});
        console.log("from db getting user:",userData)

        res.status(200).json({message:"user found",userData:userData})

    }catch(e){
        res.status(500).json({message:"Internal sever error",error:e.message})
    }
}


export const googleAuthController=async(req,res)=>{
    try{
        const {code}=req.body;
        console.log("google given code:",code)
       
        const {tokens}=await clientG.getToken(code);

        
        console.log("after code becomes tokens :",tokens)
        
        const ticket=await clientG.verifyIdToken({

    idToken:tokens.id_token,

    audience:process.env.GOOGLE_CLIENT_ID

});
        const payload=ticket.getPayload();
       console.log("what si given by goole:",payload)
        const {sub,email,name}=payload;

        let user=await userModel.findOne({email});
          console.log("form the db find it ",user)
        if(!user){
            user=await userModel.create({
            name,
            email,
            provider:"google",
            googleId:sub,
            });

        }

        const {AccessToken,RefreshToken}=generateToken(user.email,user._id,user.role);

        res.cookie("Access_Token",AccessToken,{httpOnly:true,sameSite:"lax",secure:false})
        .cookie("Refresh_Token",RefreshToken,{httpOnly:true,sameSite:"lax",secure:false})
        .status(200)
        .json({success:true,user})
    }catch(e){
        res.status(500).json({message:e.message})
    }

}
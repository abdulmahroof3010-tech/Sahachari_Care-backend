import {client} from "../config/redis.js";
import generateOtp from "../utils/otp.js";
import transporter from "../config/nodemiler.js";
import renderTemplate from "../utils/renderTemplate.js"



export const sendOtp=async(email,purpose)=>{
    try{
        const otp=generateOtp();

        await client.set(`${purpose}:otp:${email}`,otp,{EX:300});

        let template="";
        let subject="";

        if(purpose==="register"){
            template="otp",
            subject="Email Verification OTP"
        }

        if(purpose === "forgot"){
            template="forgot-password",
            subject="Reset Password OTP"
        }

        const html=await renderTemplate(template,{otp});

        await transporter.sendMail({
            from:`Sahachari Care" <${process.env.EMAIL_NAME} `,
            to :email,
            subject,
              html
        });

    return {success :true}

    }catch(e){
           console.log("Send OTP Error",e);
        return{success:false,message:"Failed to send OTP"}
    }
};



export const verifyOtp=async(email,userOtp,purpose)=>{
    try{
        const storedOtp=await client.get(`${purpose}:otp:${email}`);

        if(!storedOtp){
            return {success:false,message:"OTP expired"}
        }

        if(storedOtp.trim()===userOtp.trim()){
            await client.del(`${purpose}:otp:${email}`);
            return {success:true}
        }
        return {success:false,message:"Invalid OTP"}
    }catch(e){
        console.log("Verify OTP Error:",e);
        return {success:false,message:"Something went wrong"};
    }
}



import {client} from "../config/redis.js";
import generateOtp from "../utils/otp.js";
import transporter from "../config/nodemiler.js";
import renderTemplate from "../utils/renderTemplate.js"
import {sendOTP} from "./whatsAppService.js"


export const sendOtp = async (email, purpose, phoneNumber) => {
    try {
        const otp = generateOtp();

        // Store OTP in Redis for 5 minutes
        await client.set(
            `${purpose}:otp:${email}`,
            otp,
            { EX: 60 }
        );

        // Attempt WhatsApp first if a phone number is available
        if (phoneNumber) {
            try {
                if (purpose === "register") {
                    await sendOTP(phoneNumber, otp);
                } else if (purpose === "forgot") {
                    await sendForgotPasswordOTP(phoneNumber, otp);
                }

                return { success: true, channel: "whatsapp" };

            } catch (whatsappError) {
                console.error(
                    "WhatsApp OTP failed. Trying email fallback:",
                    whatsappError.response?.data || whatsappError.message
                );
            }
        }

        // Email fallback
        let template = "";
        let subject = "";

        if (purpose === "register") {
            template = "otp";
            subject = "Email Verification OTP";
        } else if (purpose === "forgot") {
            template = "forgot-password";
            subject = "Reset Password OTP";
        } else {
            throw new Error("Invalid OTP purpose");
        }

        const html = await renderTemplate(template, { otp });

        await transporter.sendMail({
            from: `"Sahachari Care" <${process.env.EMAIL_NAME}>`,
            to: email,
            subject,
            html
        });

        return { success: true, channel: "email" };

    } catch (error) {
        console.error("Send OTP Error:", error);

        return {
            success: false,
            message: "Failed to send OTP"
        };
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



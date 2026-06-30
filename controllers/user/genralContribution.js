import constributionModel from "../../models/Contribution.js";
import razorpay from "../../config/razorPay.js";
import crypto from "crypto"
import dotenv from "dotenv"
dotenv.config();




export const createDonation=async(req,res)=>{
    try{

        const {amount}=req.body;

        if(!amount  || amount <=0){
            return res.status(400).json({success:false,message:"Valid amount is required"})
        }

        const options={
            amount:amount*100,
            currency:"INR",
            receipt:`donation_${Date.now()}`,
        };

        const order=await razorpay.orders.create(options);

        return res.status(200).json({success:true,order})

    }catch(e){
        return res.status(500).json({success:false,message:"Failed to create donation"})
    }

};


export const verifyDonation=async(req,res)=>{
    try{
        const {razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            amount
        }=req.body;

        const userId=req.user.userId

        const body=razorpay_order_id + "|" +razorpay_payment_id

        const expectedSignature=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET)
                                  .update(body).digest("hex");

       if(expectedSignature !== razorpay_signature){
        return res.status(400).json({success:false,message:"Payment Verification failed"})
       }
       const count = await constributionModel.countDocuments({type: "general"});
       const receiptNumber = `GEN${String(count + 1).padStart(5, "0")}`;



       const donation=await constributionModel.create({
        userId,
        type:"general",
        amount,
        paymentMethod:"Online",
        transactionId:razorpay_payment_id,
        receiptNumber,
        paymentStatus:"paid",
       })

       res.status(201).json({success:true,message:"Donation successfull",donation})

    }catch(e){

        console.log("verify",e)
        res.status(500).json({success:false,message:"Verification failed"})
    }
}

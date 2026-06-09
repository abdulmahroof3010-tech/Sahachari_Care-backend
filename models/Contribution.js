import mongoose from "mongoose";

const contributionSchema=mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    type:{
        type:String,
        enum:["general","community"],
        required:true
    },
    houseName:{
        type:String,
        required:true
    },
    guardianName:{
        type:String ,
        required:true
    },
    contributionYear:{
        type :Number,
        required:true
    },
    amount:{
        type:Number,
        required:true
    },
    paymentMethod:{
        type:String
    },
    transactionId:{
        type:String,
        required:true
    },
    paymentStatus:{
        type:String,
        enum:["pending","paid","failed"],
        default:"pending",
        required:true
    },

},{timestamps:true});

const constributionModel=mongoose.model("Contribution",contributionSchema);

export default constributionModel
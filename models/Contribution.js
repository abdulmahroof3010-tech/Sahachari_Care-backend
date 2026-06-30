import mongoose from "mongoose";

const contributionSchema=mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Users",
        required:true,
    },
    type:{
        type:String,
        enum:["general","community"],
        required:true
    },
    houseName:{
        type:String,
        
    },
    guardianName:{
        type:String ,
        
    },
    contributionYear:{
        type :Number,
       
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
        default:null
    },
    paymentStatus:{
        type:String,
        enum:["pending","paid","failed"],
        default:"pending",
        required:true
    },
    receiptNumber:{
    type:String,
    unique:true
},

},{timestamps:true});

const constributionModel=mongoose.model("Contribution",contributionSchema);

export default constributionModel
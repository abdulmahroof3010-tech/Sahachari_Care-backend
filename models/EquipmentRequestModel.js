    import mongoose from "mongoose";

    const equipmentRequestSchema=mongoose.Schema({
        userId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Users",
            default:null
        },
        equipmentId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Equipment",
            required:true
        },
        requestId:{
            type:String,
            unique:true
        },
        patientName:{
            type:String,
            required:true
        },
        phoneNumber:{
            type:String,
        },
        address:{
            type:String,
        },
        reason:{
            type:String,
            
        },
        
        status:{
            type:String,
            enum:["pending","approved","rejected","taken","returned","cancelled"],
            default:"pending"
        },
        requestDate:{
            type:Date,
            default:Date.now,
            
        },

        approvedDate:{
            type:Date
        },
        takenDate:{
            type:Date,
            
        },
        expectedReturnDate:{
            type:Date
        },
        returnedDate:{
            type:Date,
            
        },
        providedBy:{
            type:String,        
        
        },
        takenBy:{
            type:String
        },
        rejectionReason:{
            type:String
        },
        pickupDate:{
            type:Date
        },
        pickupTime:{
            type:String
        },
    },{timestamps:true});

    const equipmentRequestModel=mongoose.model("EquipmentRequest",equipmentRequestSchema);

    export default equipmentRequestModel
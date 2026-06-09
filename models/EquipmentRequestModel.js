import mongoose from "mongoose";

const equipmentRequestSchema=mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    equipmentId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Equipment",
        require:true
    },
    patientName:{
        type:String,
        required:true
    },
    reason:{
        type:String,
        required:true
    },
    
    status:{
        type:String,
        enum:["pending","approved","rejected","taken","returned","cancelled"],
        default:"pending"
    },
    requestDate:{
        type:Date,
        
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
        required:true
    },
    providedBy:{
        type:String,
        required:true
    }
},{timestamps:true});

const equipmentRequestModel=mongoose.model("EquipmentRequest",equipmentRequestSchema);

export default equipmentRequestModel
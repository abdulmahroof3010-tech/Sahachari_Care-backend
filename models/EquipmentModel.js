import mongoose from "mongoose";

const equipmentSchema=mongoose.Schema({
    name:{
        type: String,
        required:true
    },
    category:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    totalStock:{
        type:Number,
        required:true,
        default:0
    },

    availableStock:{
        type:Number,
        required:true
    },
    image:{
       url:{type:String,required:true},
       key:{type:String,required:true}
    }
},{timestamps:true});

const equipmentModel=mongoose.model("Equipment",equipmentSchema);

export default equipmentModel
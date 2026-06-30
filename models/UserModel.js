import mongoose from "mongoose";

const userSchema=mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    phoneNumber:{
        type:String,
        
    },
    password:{
        type:String,
        select:false
    },
    provider:{
        type:String,
        enum:["local","google"],
        default:"local"
    },

    googleId:{
        type:String,
        default:null
    },

    role:{
        default:"user",
        enum:["user","admin"],
        type:String
    },
    address:{
        type :String
    },
    isBlocked:{
        default:false,
        type:Boolean
    }

},{timestamps:true});


const userModel=mongoose.model("Users",userSchema);

export default userModel
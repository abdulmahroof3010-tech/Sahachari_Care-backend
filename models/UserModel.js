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
        required:true
    },
    password:{
        type:String,
        required:true,
        select:false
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
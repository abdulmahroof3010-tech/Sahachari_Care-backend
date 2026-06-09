import mongoose from "mongoose";

const notificationSchema=mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true

    },

    title:{
        type:String,
        required:true
    },
    message:{
        type:String,
        required:true
    },
    type:{
        enum:["request","approval","rejection","reminder"],
        type:String,
        required:true

    },
    isRead:{
        type:Boolean,
        required:true
    }
},{timestamps:true});

const notificationModel=mongoose.model("Notification",notificationSchema);

export default notificationModel
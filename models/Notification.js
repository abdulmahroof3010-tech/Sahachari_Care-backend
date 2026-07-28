import mongoose from "mongoose";

const notificationSchema=mongoose.Schema({
   

    title:{
        type:String,
        required:true
    },
    message:{
        type:String,
        required:true
    },
    type:{
        enum:["request", "reminder","stock"],
        type:String,
        required:true

    },
    isRead:{
        type:Boolean,
         default: false,
    },
    requestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "EquipmentRequest"
}
},{timestamps:true});

const notificationModel=mongoose.model("Notification",notificationSchema);

export default notificationModel
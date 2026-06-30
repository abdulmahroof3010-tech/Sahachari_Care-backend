    import mongoose from "mongoose";

    const expenseSchema=mongoose.Schema({
        title:{
            type:String,
            required:true
        },
        category: {
      type: String,
      enum: [
        "Equipment Purchase",
        "Equipment Maintenance",
        "Transportation",
        "Utilities",
        "Other",
      ],
   
    },

        amount:{
            type:Number,
             },
        description:{
            type:String,
            required:true
        },

        expenseDate:{
            type:Date,
        },
         paidTo: String,
         paymentMethod: {
        type: String,
        enum: ["Cash","UPI","Bank Transfer","Cheque","Card"]
    },
    isDeleted: {
    type: Boolean,
    default: false
}
    },{timestamps:true});

    const expenseModel=mongoose.model("Expense",expenseSchema)

    export default expenseModel
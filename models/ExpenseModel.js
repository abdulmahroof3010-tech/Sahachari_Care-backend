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
      required: true,
    },

        amount:{
            type:Number,
            required:true

        },
        description:{
            type:String,
            required:true
        },
        expenseDate:{
            type:Date,
            required:true
        }
    },{timestamps:true});

    const expenseModel=mongoose.model("Expense",expenseSchema)

    export default expenseModel
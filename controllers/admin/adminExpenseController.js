import expenseModel from "../../models/ExpenseModel.js";

export const getExpense=async(req ,res)=>{
    try{
        const {page,search,category,limit}=req.query;

        let filter={ isDeleted: false};

        if (category && category !== "All") {
            filter.category = category;
        }

        if (search) {
         filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { paidTo: { $regex: search, $options: "i" } },
       
    ];
}

        
        const pageNumber=Number(page)>0 ?Number(page) :1;
        const limitValue=Number(limit)>0?Number(limit) :10 ;
        const skip=(pageNumber-1) * limitValue;

       const [expense,total,totalExpense,categorySummary]=await Promise.all([

        expenseModel.find(filter).skip(skip).limit(limitValue).sort({ createdAt: -1 }),
        expenseModel.countDocuments(filter),
        expenseModel.aggregate([{$group:{_id:null,total:{$sum:"$amount"}}}]),
        expenseModel.aggregate([{$group:{_id:"$category",total:{$sum:"$amount"}}},{$sort:{total:-1}},{$limit:1}])
           
        ])
        const totalExpenses = totalExpense[0]?.total || 0;
        const highest = categorySummary[0];
        const percentage =totalExpenses > 0? ((highest.total / totalExpenses) * 100).toFixed(1): 0;


        res.status(200).json({success:true,expenses:expense,totalExpense:totalExpenses,highestCategory: {
        category: categorySummary[0]?._id || "",
        amount: categorySummary[0]?.total || 0,
        percentage
    },  pagination: {
        page: pageNumber,

        limit: limitValue,
        total,
        totalPages: Math.ceil(total / limitValue)
    }})


    }catch(e){
        res.status(500).json({success:false,message:e.message})
    }
}



export const addExpense=async(req ,res)=>{
    try{

        const {category,title,amount,expenseDate, paidTo,paymentMethod,description}=req.body;

        if(!category || !title || amount == null  || !expenseDate || !paidTo || !paymentMethod || !description){
            return res.status(400).json({success:false,message:"All field is required"})
        }
        if (amount <= 0) {
    return res.status(400).json({
        success: false,
        message: "Amount must be greater than 0"
    });
}

        const expenses=await expenseModel.create({
            category,
            title,
            amount,
            expenseDate,
            paidTo,
            paymentMethod,
            description
        })

        res.status(201).json({success:true,message:"expense added successful",expenses})

    }catch(e){
        res.status(500).json({success:false,message:e.message})

    }
}


export const editExpense=async(req, res)=>{
    try{
        const {id}=req.params;

         const expense=await expenseModel.findByIdAndUpdate(id,req.body,{new:true,runValidators:true});

         if(!expense){
            return res.status(404).json({success:false,message:"expense not found"});
         }

         res.status(200).json({success:true,message:"expense updated successfully",expense})

    }catch(e){
        res.status(500).json({success:false,message:e.message})
    }
}


export const deleteExpense=async(req,res)=>{
    try{
        const {id}=req.params;

        const expense=await expenseModel.findByIdAndUpdate(id, {isDeleted: true},{ new: true });

        if(!expense){
            return res.status(404).json({success:false,message:"Expense not found"})
        }

       res.status(200).json({success:true,message:"expense is deleted successfully"})


    }catch(e){
        res.status(500).json({success:false,message:e.message})
    }
}

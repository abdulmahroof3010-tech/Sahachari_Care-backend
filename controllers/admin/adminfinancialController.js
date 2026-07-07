import expenseModel from "../../models/ExpenseModel.js";
import constributionModel from "../../models/Contribution.js";



export const getFinancialRecord=async(req , res)=>{
    try{
      const {type="all",page=1,limit=10}=req.query;

      let transaction=[];


      
         if(type ==="all" || type === "income"){
          const contribution=await constributionModel.find();

          const income=contribution.map((item)=>({
            _id:item._id,
            type:"income",
            category:item.type,
            description:item.type==="community"?`${item.houseName} Contribution`
                          :"General Contribution",
            amount: item.amount,
            date: item.createdAt,

          }))

          transaction.push(...income);

           
         }
      

     
        if(type ==="all" || type === "expense"){
            const expenses=await expenseModel.find({isDeleted:false});

            const expense=expenses.map((item)=>({
                _id:item._id,
                type:"expense",
                category:item.title,
                description:item.description,
                amount:item.amount,
                date:item.expenseDate,
            }));

            transaction.push(...expense);
        }
      
      transaction.sort((a, b) => new Date(b.date) - new Date(a.date));
       const currentPage = Number(page);
    const pageSize = Number(limit);

    const totalRecords = transaction.length;
    const totalPages = Math.ceil(totalRecords / pageSize);

    const paginatedTransactions = transaction.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );
     res.status(200).json({success: true,currentPage,totalPages,totalRecords,transactions: paginatedTransactions});
    }catch(e){
        res.status(500).json({success: false,message: "Failed to fetch financial records" });
    }
}


export const getFinancialSummary = async (req, res) => {
  try {
    const now = new Date();

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      1
    );

    const [totalIncomeResult,totalExpenseResult,monthlyIncomeResult,monthlyExpenseResult, ] = await Promise.all([
        constributionModel.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      
      expenseModel.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

      
      constributionModel.aggregate([
        {
          $match: {
            createdAt: {
              $gte: startOfMonth,
              $lt: endOfMonth,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),

     
      expenseModel.aggregate([
    
        {
          $match: {
            isDeleted: false,
            expenseDate: {
              $gte: startOfMonth,
              $lt: endOfMonth,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    const totalIncome = totalIncomeResult[0]?.total || 0;
    const totalExpense = totalExpenseResult[0]?.total || 0;
    const monthlyIncome = monthlyIncomeResult[0]?.total || 0;
    const monthlyExpense = monthlyExpenseResult[0]?.total || 0;

    res.status(200).json({success: true,summary: {totalIncome,totalExpense,totalBalance: totalIncome - totalExpense,
        monthlyIncome,
        monthlyExpense,
        netSavings: totalIncome - totalExpense,
      },
    });
  } catch (error) {
   res.status(500).json({success: false,message: "Failed to fetch financial summary",});
  }
};
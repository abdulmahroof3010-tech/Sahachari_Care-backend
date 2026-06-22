import equipmentRequestModel from "../../models/EquipmentRequestModel.js";
import userModel from "../../models/UserModel.js";
import equipmentModel from "../../models/EquipmentModel.js"
import constributionModel from "../../models/Contribution.js";



export const getDashboardData=async(req ,res)=>{
    try{
    
        const days=Number(req.query.days)|| 7

        const pendingRequests=await equipmentRequestModel.countDocuments({status:"pending"});

        const takenEquipment=await equipmentRequestModel.countDocuments({status:"taken"});

        const activeMembers=await userModel.countDocuments({role:"user"});

         const contributionResult = await constributionModel.aggregate([{
                 $group: {
                 _id: null,
                 total: { $sum: "$amount" },
           },
        },]);

        const montlyContribution=contributionResult.length>0?contributionResult[0].total:0;

        const recentRequests=await equipmentRequestModel.find().populate("equipmentId","name").sort({createdAt:-1}).limit(7);

        const upcomingReturs=await equipmentRequestModel.find({status:"taken"}).populate("equipmentId","name")
                                 .sort({expectedReturnDate:1}).limit(5);

                                
        const equipmentDistribution=await equipmentModel.find({},{name:1,totalStock:1,availableStock:1});

        const startDate=new Date();
        startDate.setDate(startDate.getDate()-days)


         const requestTrends = await equipmentRequestModel.aggregate([{
            $match:{
                createdAt:{
                    $gte:startDate,
                }
            }
         },
             {
              $group: {
                _id: {
                     $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
           },
            requests: { $sum: 1 },
           },
          },
           {
            $sort: { _id: 1 },
           },
          
          ]);

          res.status(200).json({cards:{
            pendingRequests,
            takenEquipment,
            activeMembers,
            montlyContribution
          },
          recentRequests,
          upcomingReturs,
          requestTrends,
          equipmentDistribution
        });
                                     

    }catch(e){
        res.status(500).json({success:false,message:"Failed to load dashboard data"})

    }
}
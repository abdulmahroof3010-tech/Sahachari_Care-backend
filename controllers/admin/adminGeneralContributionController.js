import constributionModel from "../../models/Contribution.js";


export const getContribution=async(req,res)=>{
    try{
        
        const {search,page,limit}=req.query;

        const filter={type:"general"};

        if(search){
            filter.$or=[{ receiptNumber: { $regex: search, $options: "i" } }]
        }

        const pageNumber = Number(req.query.page) || 1;
       const limitValue = Number(req.query.limit) || 10;
       const skip = (pageNumber - 1) * limitValue;


        const generalContribution=await constributionModel.find(filter).skip(skip).limit(limitValue)
                                   .populate("userId","name email phoneNumber").sort({createdAt:-1});
    const total = await constributionModel.countDocuments(filter);
      res.status(200).json({success:true,generalContribution,total,pageNumber,pages: Math.ceil(total / limitValue)});

    }catch(e){
    res.status(500).json({success:false,message:e.message})

    }
}

export const getContributionStats=async(req,res)=>{
    try{



        const [stats]=await constributionModel.aggregate([{$match:{type:"general"}},{$group:{_id:null,totalContribution:{$sum:"$amount"},
                                     avarageDontation:{$avg:"$amount"}}}]);

         const currentDate=new Date();

        const startOfMonth=new Date(currentDate.getFullYear(),currentDate.getMonth(),1);

        const [monthStats]=await constributionModel.aggregate([{$match:{type:"general",createdAt:{$gte:startOfMonth}}},
                            {
                                $group:{_id:null,thisMonthContribution:{$sum:"$amount"}}
                            }
        ]);

        res.status(200).json({success:true,stats:{totalContribution:stats?.totalContribution ||0,
               avarageDontation:Math.round(stats?.avarageDontation || 0),thisMonthContribution:monthStats?.thisMonthContribution ||0
        }})

            
    }catch(e){
        res.status(500).json({success:false,message:"internal server error"})

    }
}
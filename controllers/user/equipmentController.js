import  equipmentModel from "../../models/EquipmentModel.js"

export const getAllEquipment=async(req ,res)=>{
    try{
         const {name,limit,page,category,availability}=req.query;

         const filter={};

         if(category){
            filter.category=category;
         }

         if(name  && name.trim() !==""){
            filter.name={$regex:name.trim(),$options:"i"}
         }

         if(availability ==="available"){
            filter.availableStock={$gt:0}
         }

         if(availability ==="not_available"){
            filter.availableStock=0
         }

         const pageNumber=Number(page)>0 ?Number(page) :1;
         const limitValue=Number(limit) >0 ? Number(limit) : 0;
         const skip=(pageNumber-1)*limitValue;

         const equipmentData=await equipmentModel.find(filter).skip(skip).limit(limitValue).lean(); 
         const totalCount=await equipmentModel.countDocuments(filter);

         res.status(200).json({message:"Equipment  Get successfuly", equipments:equipmentData,page:pageNumber,totalPage:Math.ceil(totalCount/limitValue)})

    }catch(e){
        res.status(500).json({message:"Equipment Fetching error in server",error:e.message})

    }
}


export const getEquipmentById=async(req,res)=>{
    try{

        const {id}=req.params;
        const equipmentDataById=await equipmentModel.findById({_id:id}).lean();
        if(!equipmentDataById){
            return res.status(404).json({message:`No equipment by  this Id no ${id}`})
        }

        res.status(200).json({message:"successfuly equipment get by Id ",equipment:equipmentDataById})
    } catch(e){
        res.status(500).json({message:e.message})
    }
}

export const  getCategories=async(req,res)=>{
   
    try{
        const categories=await equipmentModel.distinct("category")

        res.status(200).json({categories:categories})

    }catch(e){
        res.status(500).json({error:e.message})

    }
};

export const getFeaturedEquipment = async (req, res) => {
  try {
    const equipments = await equipmentModel
      .find({
        availableStock: { $gt: 0 },
      })
      .sort({ createdAt: -1 })
      .limit(4);

    res.status(200).json({
      success: true,
      equipments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch featured equipment",
    });
  }
};
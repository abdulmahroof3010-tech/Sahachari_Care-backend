import {s3} from "../../config/s3.js"
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import equipmentModel from "../../models/EquipmentModel.js";
import dotenv from "dotenv"

dotenv.config();

export const adminGetEquipment=async(req ,res)=>{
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

         if(availability ==="out_of_stock"){
            filter.availableStock=0
         }

         const pageNumber=Number(page)>0 ?Number(page) :1;
         const limitValue=Number(limit) >0 ? Number(limit) : 6;
         const skip=(pageNumber-1)*limitValue;

         const equipmentData=await equipmentModel.find(filter).sort({createdAt:-1}).skip(skip).limit(limitValue).lean(); 
         const totalCount=await equipmentModel.countDocuments(filter);

         res.status(200).json({message:"Equipment  Get successfuly", equipments:equipmentData,page:pageNumber,totalPage:Math.ceil(totalCount/limitValue)})

    }catch(e){
        res.status(500).json({message:"Equipment Fetching error in server",error:e.message})

    }
}

export const getSpecificEquipment=async(req,res)=>{
    try{
        const {id}=req.params;
        
        if(!id){
            return res.status(400).json({Error:"No Equipment Id"})
        }

        const equipmentById=await equipmentModel.findById(id);

        if(!equipmentById){
            return res.status(404).json({Error:"Equipment not Found"})
        }

        res.status(200).json({status:"success",equipment:equipmentById})
    }catch(e){
        res.status(500).json({error:e.message})
    }
}





export const addEquipment=async(req,res)=>{
    try{
       
        const {name, category, description,totalStock}=req.body;

        if(!name || !category || !description || !totalStock){
            return res.status(400).json({message:"All fields are required"})
        }


        const existing=await equipmentModel.findOne({name});
        if(existing){
            return res.status(400).json({message:"Equipment already exists"})
        }

       let equipment;
        if(req.file){
            
        
            const fileName= `${Date.now()}-${req.file.originalname}`;

            await s3.send(
                new PutObjectCommand({
                    Bucket:process.env.AWS_BUCKET_NAME,
                    Key:fileName,
                    Body:req.file.buffer,
                    ContentType:req.file.mimetype
                })
            );
           const image={
            url:`https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`,
            key:fileName
           }

           equipment=await equipmentModel.create({
               name,category,description,totalStock:Number(totalStock), availableStock:Number(totalStock) ,image
           })
        }else{
            return res.status(400).json({message:"image is required"})
        }


        res.status(201).json({success:true,equipment});
     }catch(e){
        res.status(500).json({success:false,message:"Failed to add equipment"})
     }
}


export const editEquipment=async(req,res)=>{
    try{

        const {id}=req.params;
        const {name, category, description,totalStock}=req.body;

        const equipment=await equipmentModel.findById(id);

        if(!equipment){
            return res.status(404).json({message:"Equipment not found"})
        }

        if(name){
            const existing=await equipmentModel.findOne({
                name,
                _id:{$ne:id}
            });

            if(existing){
                return res.status(400).json({message:"Equipment name already exists"})
            }
        }

        let image=equipment.image;

        if(req.file){
            const fileName=`${Date.now()}-${req.file.originalname}`;

            await s3.send(
               new PutObjectCommand({
                    Bucket: process.env.AWS_BUCKET_NAME,
                    Key:fileName,
                    Body:req.file.buffer,
                    ContentType:req.file.mimetype
                })
            );

            const imageUrl=`https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`
           
            if(equipment.image?.key){
                await s3.send(
                    new DeleteObjectCommand({
                        Bucket:process.env.AWS_BUCKET_NAME,
                        Key:equipment.image.key
                    })
                );
            }
                image={
                    url:imageUrl,
                    key:fileName
                };
            }

            
            const updateEquipment=await equipmentModel.findByIdAndUpdate(
                id,
                {
                    name:name??equipment.name,
                    category:category?? equipment.category,
                    description:description ??equipment.description,
                    totalStock:totalStock?Number(totalStock):equipment.totalStock,
                    image,
                },{new:true}
            )


        return res.status(200).json({success:true,equipment:updateEquipment});

    }catch(e){
        return res.status(500).json({success:false,message:"Failed to update equipment"})

    }
}

export const getEquipmentStats = async(req,res)=>{
   try{

      const totalItems = await equipmentModel.countDocuments();

      const availableItems = await equipmentModel.aggregate([
         {
            $group:{
               _id:null,
               total:{
                  $sum:"$availableStock"
               }
            }
         }
      ]);

      const borrowedItems = await equipmentModel.aggregate([
         {
            $group:{
               _id:null,
               total:{
                  $sum:{
                     $subtract:[
                        "$totalStock",
                        "$availableStock"
                     ]
                  }
               }
            }
         }
      ]);

      const lowStockItems =
         await equipmentModel.countDocuments({
            availableStock:{ $lte:2 }
         });

      res.status(200).json({
         totalItems,
         availableItems:
            availableItems[0]?.total || 0,
         borrowedItems:
            borrowedItems[0]?.total || 0,
         lowStockItems
      });

   }catch(error){
      res.status(500).json({
         message:error.message
      });
   }
}

export const getCategories = async(req,res)=>{
   try{
      const categories =
         await equipmentModel.distinct("category");

      res.status(200).json({
         categories
      });
   }catch(error){
      res.status(500).json({
         message:error.message
      });
   }
}






import {s3} from "../../config/s3.js"
import { PutObjectCommand } from "@aws-sdk/client-s3";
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



export const addEquipment=async(req,res)=>{
    try{
        console.log(req.body)
        const {name, category, description,totalStock}=req.body;

        if(!name || !category || !description || !totalStock){
            return res.status(400).json({message:"All fields are required"})
        }


        const existing=await equipmentModel.findOne({name});
        if(existing){
            return res.status(400).json({message:"Equipment already exists"})
        }

        let imageUrl;
        if(!req.file){
            return res.status(400).json({message:"image is required"})
        }else{
            const fileName= `${Date.now()}-${req.file.originalname}`;

            await s3.send(
                new PutObjectCommand({
                    Bucket:process.env.AWS_BUCKET_NAME,
                    Key:fileName,
                    Body:req.file.buffer,
                    ContentType:req.file.mimetype
                })
            );

         imageUrl=`https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;

        }

        const equipment=await equipmentModel.create({
            name,category,description,totalStock:Number(totalStock), availableStock:Number(totalStock) ,image:imageUrl
        })

        res.status(201).json({success:true,equipment});
     }catch(e){
        res.status(500).json({success:false,message:"Failed to add equipment"})
     }
}


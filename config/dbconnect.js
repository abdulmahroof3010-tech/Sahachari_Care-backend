import mongoose from "mongoose"
import dotenv from "dotenv"
dotenv.config()

const connectDB=async()=>{
    try{
   
        await mongoose.connect(process.env.DATABASE_URL);
        console.log("DataBase Connected Successfuly")
    }catch(e){
        console.log("DataBase Connect Failed",e.message);
        process.exit(1)
    }
}

export default connectDB
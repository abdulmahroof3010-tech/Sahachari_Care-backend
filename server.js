import express from "express"
import connectDB from "./config/dbconnect.js";
import dotenv from "dotenv"
dotenv.config();
import { connectRedis } from "./config/redis.js";
import cookieParser from "cookie-parser";
import  cors from "cors"

import http from "http";
import { Server } from "socket.io";


const PORT=process.env.PORT || 3000

const app=express();
const server=http.createServer(app);

const io=new Server(server,{
    cors:{
        origin:"http://localhost:5173",
        credentials:true
    }
});

app.set("io", io);

io.on("connection",(socket)=>{
    console.log("socket is Connected");
    console.log("Socket id :",socket.id);
    
    socket.on("disconnect",()=>{
           console.log("Socket Disconnected")
    })
})

import userRoute from "./routes/userRoute.js"
import adminEquipmentRoute from "./routes/admin/adminEquipmentRoute.js";
import equipmentRoute from "./routes/equipmentRoute.js"
import requestRoute from "./routes/equipmentRequestRoute.js"
import donationRoute from "./routes/donationRoute.js"


import adminDashbordRoutes from "./routes/admin/adminDashboardRoute.js"
import adminRequestRoutes from "./routes/admin/adminRequestRoute.js"
import adminReturnTrackingRoute from "./routes/admin/adminReturnTrackingRoute.js"
import adminContributionRoute from "./routes/admin/generalContributionRoute.js";
import adminExpenseRoute from "./routes/admin/adminExpenseRoute.js";
import adminFinancialRoute from "./routes/admin/adminFinancialRoute.js"
import adminUserRoute from "./routes/admin/adminUserRoute.js"
import adminNotificationRoute from "./routes/admin/adminNotificationRoute.js"

import "./cron/reminderCron.js";
import "./cron/notificationCleanUp.js"


app.use(cors({origin: "http://localhost:5173",
      credentials:true,
}))


app.use(express.json());
app.use(express.urlencoded({extended:true}))
app.use(cookieParser());


app.use("/api/auth",userRoute);
app.use("/api/equipment",equipmentRoute);
app.use("/api/request",requestRoute);
app.use("/api/donation",donationRoute);




//admin Routes
app.use("/api/admin/dashboard",adminDashbordRoutes)
app.use("/api/admin/equipment",adminEquipmentRoute)
app.use("/api/admin/requests",adminRequestRoutes);
app.use("/api/admin/returns",adminReturnTrackingRoute);
app.use("/api/admin/contribution",adminContributionRoute);
app.use("/api/admin/expense",adminExpenseRoute);
app.use("/api/admin/financial",adminFinancialRoute);
app.use("/api/admin/users",adminUserRoute);
app.use("/api/admin/notification",adminNotificationRoute);




const startServer=async()=>{
    try{
        await connectDB()
        
        server.listen(PORT ,()=>{
            console.log(`Server is Running Successful ${PORT}`)
        })
        
        connectRedis()

    }catch(e){
        console.log("server start error:",e);
        process.exit(1);
    }
}

startServer();
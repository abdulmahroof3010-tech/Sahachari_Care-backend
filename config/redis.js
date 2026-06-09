import { createClient } from "redis";

export const client=createClient({
    url:"redis://localhost:6379"
});

client.on("error",(err)=>console.log("redis err",err));

export async function connectRedis() {
    try{
        await   client.connect();
        console.log("redis connected successfuly")
    }catch(e){
        console.log("Redis connection fail",e.message)
    }

    
}


import axios from "axios";
import dotenv from "dotenv";
dotenv.config();


export const sendMessage=async(phoneNumber,templateName,parameters)=>{

        console.log("1. sendMessage() called");

    try{

        
        const phoneNumberId=process.env.WHATSAPP_PHONE_NUMBER_ID;
        const accessToken=process.env.WHATSAPP_ACCESS_TOKEN;
        const version=process.env.GRAPH_API_VERSION;

         console.log("2. Environment variables loaded:", {
            hasPhoneNumberId: Boolean(phoneNumberId),
            hasAccessToken: Boolean(accessToken),
            hasGraphVersion: Boolean(version),
            tokenLength: accessToken?.length
        });

          console.log("3. Sending request to WhatsApp API");

      
        
        const response=await axios.post(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`,{
            messaging_product:"whatsapp",
        to:phoneNumber,
        type:"template",
        template:{
            name:templateName,
            language:{
                code:"en_US"
            },
            components:[{
                type:"body",
                parameters:parameters
            }]
        }
        
    }, {headers:{Authorization:`Bearer ${accessToken}`,"Content-Type":"application/json"}}
    
);


        console.log("4. WhatsApp API request succeeded");

return response.data;
}catch(error){
     console.error(
            "WhatsApp Error:",
            error.response?.data || error.message
        );
        throw error;
}
      



}

export const sendOTP=async(phoneNumber,otp)=>{
     console.log("A. sendOTP() called");

    try{

        const parameters=[ {
            type: "text",
            text: "User"
        },
        {
            type: "text",
            text: String(otp)
        },
        {
            type: "text",
            text: "5 minutes"
        }];
        
        const TEMPLATE_NAME = "jaspers_market_order_confirmation_v1";
     await   sendMessage(phoneNumber,TEMPLATE_NAME,parameters)
    }catch(error){
         throw error;
    }

}

export const sendForgotPasswordOTP = async (phoneNumber, otp) => {
    try {
        const parameters = [
            {
                type: "text",
                text: otp
            }
        ];

        const TEMPLATE_NAME = "otp_verification";

        await sendMessage(phoneNumber, TEMPLATE_NAME, parameters);

    } catch (error) {
        throw error;
    }
};

export const sendApprovalMessage = async (phoneNumber, approvalData) => {
    try {
        const {
            userName,
            equipmentName,
            pickupDate,
            pickupTime,
            mapLink
        } = approvalData;

        const parameters = [
            {
                type: "text",
                text: userName
            },
            {
                type: "text",
                text: equipmentName
            },
            {
                type: "text",
                text: pickupDate
            },
            {
                type: "text",
                text: pickupTime
            },
            {
                type: "text",
                text: mapLink
            }
        ];

        const TEMPLATE_NAME = "equipment_approved";

        await sendMessage(
            phoneNumber,
            TEMPLATE_NAME,
            parameters
        );

    } catch (error) {
        console.error("Failed to send WhatsApp approval message:", error);
        throw error;
    }
};


export const sendRejectionMessage = async (phoneNumber, rejectionData) => {
    try {
        const {
            userName,
            equipmentName,
            reason
        } = rejectionData;

        const parameters = [
            {
                type: "text",
                text: userName
            },
            {
                type: "text",
                text: equipmentName
            },
            {
                type: "text",
                text: reason || "No reason provided"
            }
        ];

        const TEMPLATE_NAME = "equipment_rejected";

        await sendMessage(
            phoneNumber,
            TEMPLATE_NAME,
            parameters
        );

    } catch (error) {
        console.error("Failed to send WhatsApp rejection message:", error);
        throw error;
    }
};


export const sendTakenMessage = async (phoneNumber, takenData) => {
    try {
        const {
            userName,
            equipmentName,
            takenDate,
            expectedReturnDate
        } = takenData;

        const parameters = [
            {
                type: "text",
                text: userName
            },
            {
                type: "text",
                text: equipmentName
            },
            {
                type: "text",
                text: takenDate
            },
            {
                type: "text",
                text: expectedReturnDate
            }
        ];

        const TEMPLATE_NAME = "equipment_taken";

        await sendMessage(
            phoneNumber,
            TEMPLATE_NAME,
            parameters
        );

    } catch (error) {
        console.error("Failed to send WhatsApp equipment-taken message:", error);
        throw error;
    }
};


export const sendReturnReminder = async (phoneNumber, reminderData) => {
    try {
        const {
            userName,
            equipmentName,
            takenDate,
            expectedReturnDate
        } = reminderData;

        const parameters = [
            {
                type: "text",
                text: userName
            },
            {
                type: "text",
                text: equipmentName
            },
            {
                type: "text",
                text: takenDate
            },
            {
                type: "text",
                text: expectedReturnDate
            }
        ];

        const TEMPLATE_NAME = "return_reminder";

        await sendMessage(
            phoneNumber,
            TEMPLATE_NAME,
            parameters
        );

    } catch (error) {
        console.error("Failed to send WhatsApp return reminder:", error);
        throw error;
    }
};



export const sendOverDueReminder = async (phoneNumber, reminderData) => {
    try {
        const {
            userName,
            equipmentName,
            takenDate,
            expectedReturnDate
        } = reminderData;

        const parameters = [
            {
                type: "text",
                text: userName
            },
            {
                type: "text",
                text: equipmentName
            },
            {
                type: "text",
                text: takenDate
            },
            {
                type: "text",
                text: expectedReturnDate
            }
        ];

        const TEMPLATE_NAME = "overdue_reminder";

        await sendMessage(
            phoneNumber,
            TEMPLATE_NAME,
            parameters
        );

    } catch (error) {
        console.error("Failed to send WhatsApp overdue reminder:", error);
        throw error;
    }
};



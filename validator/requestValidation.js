import {z} from "zod"

const requestValidation=z.object({
    
    patientName:z.string().min(4).trim(),
    phoneNumber:z.string().regex(/^[6-9]\d{9}$/,"Please enter a valid phone number"),
    address:z.string().min(8),
    equipmentId:z.string(),
    expectedReturnDate:z.coerce.date(),
    reason:z.string(),
    handOverImmediately:z.boolean(),
    providedBy:z.string().min(4).optional(),
    takenBy:z.string().min(4).optional()    

})

export default requestValidation;
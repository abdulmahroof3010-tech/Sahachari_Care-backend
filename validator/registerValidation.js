import z from "zod"

const registerValidation=z.object({
    name:z.string().min(4).trim(),
    email:z.string().email().trim(),
    phoneNumber:z.string().min(10).max(10),
    password:z.string().min(4)
})


export default registerValidation
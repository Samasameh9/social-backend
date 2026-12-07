import {z} from "zod";
import { LanguageEnum } from "../../common/enum/security.enum.js";
import { generalValidationFields } from "../../common/utilis/validation.js";

export const sendMessage=(lang:LanguageEnum)=>{
    return z.strictObject({
     
            sendTo:generalValidationFields.id(lang),
            content:z.string().min(2)
  
    })
}
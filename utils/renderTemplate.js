import ejs from "ejs"
import path from "path"

const renderTemplate=async(templateName,data)=>{

    const body =await ejs.renderFile(path.join(process.cwd(),`service/templates/${templateName}.ejs`),data);

    const html=await ejs.renderFile(path.join(process.cwd(),"service/layout/main.ejs"),{body})

    return html
}

export default renderTemplate;
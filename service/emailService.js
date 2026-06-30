import transporter from "../config/nodemiler.js";
import ejs from "ejs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const sendEmail = async ({
  to,
  subject,
  template,
  data = {},
}) => {
  try {
    
    const templatePath = path.join(
      __dirname,
      "templates",
      `${template}.ejs`
    );

  
    const mainTemplatePath = path.join(
      __dirname,
      "../service/layout/main.ejs"
    );

   
    const body = await ejs.renderFile(templatePath, data);

    const html = await ejs.renderFile(mainTemplatePath, {
      body,
    });

   
    await transporter.sendMail({
      from: `"Sahachari Care" <${process.env.EMAIL_NAME}>`,
      to,
      subject,
      html,
    });

    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error("Email Service Error:", error);
    throw error;
  }
};
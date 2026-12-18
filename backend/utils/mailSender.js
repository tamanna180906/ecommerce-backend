const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
  service: 'gmail',
  port: 587,
  secure: false,
  auth: {
    user: process.env.NODEMAILER_EMAIL,
    pass: process.env.NODEMAILER_PASS,
  },
});


async function verificationEmail(email,token) {
  try {
  const info = await transporter.sendMail({
    from: 'tamannahasannavila@gmail.com', 
    to: email, 
    subject: "Please Varify Your Email", 
   html: `<a href='http://localhost:5173/verify/${token}'>Click Here</a>`
  });

  console.log("Message sent: %s", info.messageId);
  console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
} catch (err) {
  console.error("Error while sending mail:", err);
}

}


async function forgotPasswordEmail(email,token) {
  try {
  const info = await transporter.sendMail({
    from: 'tamannahasannavila@gmail.com', 
    to: email, 
    subject: "Reset Password", 
   html: `<a href='http://localhost:5173/resetpassword/${token}'>Click Here</a>`
  });

  console.log("Message sent: %s", info.messageId);
  console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
} catch (err) {
  console.error("Error while sending mail:", err);
}

}
module.exports={verificationEmail,forgotPasswordEmail}


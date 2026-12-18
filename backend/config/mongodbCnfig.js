const mongoose=require('mongoose')
require('dotenv').config()

function mongodbConfig(){
    
    return mongoose.connect(process.env.MONGODB_URL).then(()=>{
        console.log("mongoDB connected");
        
    }).catch(error=>{
        console.log('mongodb connection error'.error);
        
    })
}

module.exports=mongodbConfig
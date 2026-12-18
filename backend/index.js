require('dotenv').config()
const express = require('express')
const app =express()
const authRouter =require('./routes/authRouter')
const mongoose = require('mongoose')
const mongodbConfig = require('./config/mongodbCnfig')

app.use(express.json())
mongodbConfig()


app.use ('/api/v1/auth',authRouter)
const port= process.env.PORT || 5000
app.listen(port,()=>{
    console.log(`server is running on port:${port}`);
    
})


// mongodb+srv://ecommerce:jkefwfh@cluster0.2fdaen9.mongodb.net/ecommerce
// jkefwfh
// ecommerce
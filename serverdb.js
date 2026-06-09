const express=require("express");
const mongoose=require("mongoose");
const bodyParser=requie("body-parser");
const cors=require("cors");
const employeeRoutes=require("./routes/employeeRoutes");
const app=express();
app.use(bodyParser.json());
app.use(cors());
app.connect("mongodb://localhost:27017/employeeDB",{}).then(()=>{
    console.log("Connected to MongoDB");
}).catch((err)=>{
    console.error("Error connecting to MongoDB",err);
});
app.use("/api/employees",employeeRoutes);
app.listen(4000,()=>{
    console.log("Server on 4000");
});
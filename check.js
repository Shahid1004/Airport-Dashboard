const express=require('express');
const app=express();
app.use(express.json());
app.get('/palindrome',(req,res)=>{
    const {number}=req.body;
    if(number===undefined){
        return res.json({error:"Number is required"});
    }
    const word=number.toString();
    const ispal=word===word.split("").reverse().join("");
    res.json({
        number:number,
        palindrome:ispal?'It is a palindrome':'It is not a palindrome'
    });
});
app.post('/ctof',(req,res)=>{
    const c=parseFloat(req.body.celsius);
    if(isNaN(c)){return res.json({error:"Invalid input"})}
    const f=(c*9/5)+32;
    res.json({
        celsius:c,
        fahrenheit:f
    });
});
app.post('/ftoc/:fahrenheit',(req,res)=>{
    const f=parseFloat(req.params.fahrenheit);
    if(isNaN(f)){return res.json({error:"Invalid input"})}
    const c=(f-32)*5/9;
    res.json({
        fahrenheit:f,
        celsius:c
    });
});
app.listen(3000,()=>{
    console.log("Server on 3000");
});
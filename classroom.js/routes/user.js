const express=require("express")
const router=express();

router.get("/",(req,res)=>{
    res.send("get for users");


})

router.get("/:id",(req,res)=>{
    res.send("get for users id");

    
})
router.post("/",(req,res)=>{
    res.send("post for users");

    
})
router.delete("/:id",(req,res)=>{
    res.send("Delete for users");

    
})
module.exports=router
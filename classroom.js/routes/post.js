const express=require("express")
const router=express();

router.get("/",(req,res)=>{
    res.send("get for posts");


})

router.get("/:id",(req,res)=>{
    res.send("get for posts id");

    
})
router.post("/",(req,res)=>{
    res.send("post for posts");

    
})
router.delete("/:id",(req,res)=>{
    res.send("Delete for posts");

    
})
module.exports=router
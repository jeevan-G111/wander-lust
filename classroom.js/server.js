let express=require("express")
let app=express();
let users=require("./routes/user.js")
let posts=require("./routes/post.js")
const path=require("path")
const session=require("express-session")
const flash=require("connect-flash")

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use("/users",users);
app.use("/posts",posts);
const sessionOption={
    secret:"mysupersecretstring",
    resave:false,
    saveUninitialized:true
};
app.use(session(sessionOption))
app.use(flash())
app.get("/register",(req,res)=>{
    let {name ="stranger"}=req.query;
    req.session.name=name;
    if(name=="stranger"){
    req.flash("success","user not found")
        
    }else{
    req.flash("success","user registered successfully")

    }
    console.log(req.session.name);
    res.send(`welcome!!!, ${name}`);
});
app.get("/hello",(req,res)=>{
    res.locals.message=req.flash("success");
    res.render("page.ejs",{name:req.session.name,});

})
app.get("/reqcount",(req,res)=>{
    if(req.session.count){
        req.session.count++;
    }else{
        req.session.count=1;
    }
    res.send(`${req.session.name} sent a request ${req.session.count} times`);
});


app.listen(3000,()=>{
    console.log("working on port 3000 ")
})
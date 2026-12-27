let mongoose = require("mongoose");
let Schema = mongoose.Schema;
let express = require("express");
let app = express();

let Listening=require("./models/listing.js");
let path=require("path");
const Listing = require("./models/listing.js");
const methodoverride=require("method-override")
const ejsMate=require("ejs-mate");
const {listingSchema,reviewSchema}=require("./schema.js")
const wrapAsync=require("./utils/wrapAsync.js")
const ExpressError=require("./utils/ExpressError.js")
const session=require("express-session")
const flash=require("connect-flash")
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js")
const userRouter=require("./routes/user.js")
const Review = require("./models/reviews.js");


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({ extended: true }));

app.use (methodoverride("_method"));
app.engine("ejs",ejsMate)
app.use(express.static(path.join(__dirname,"/public")))
let port=8080;
app.get("/",(req,res)=>{
    res.send("welcome to airbnb");
})
const sessionOption={
    secret:"mysupersecretcode",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    }
};
app.use(session(sessionOption));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());




app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");

    next();
})
// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student1@gmail.com",
//         username:"student1"
//     })
//     let registeredUser=await User.register(fakeUser,"helloWorld");
//     res.send("result:",registeredUser);+
//     console.log(registeredUser);
// });

main().then((res)=>{
    console.log("connected to db")
}).catch(err => console.log(err));
const validateListing=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",")
        throw new ExpressError(400,errMsg);

    }else{
        next();
    }
}
const validateReview=(req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",")
        throw new ExpressError(400,errMsg);

    }else{
        next();
    }
}

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}


// app.get("/testListening",async(req,res)=>{
//      let sampleListening =new Listening({
//         title:"New Villa",
//         description:"nice ",

//         image:"https://media.istockphoto.com/id/2223376026/photo/luxury-tropical-pool-villa-at-dusk.jpg?s=612x612&w=0&k=20&c=KmXb1-GWZvz-Fa6TvMKIbNsxfEs09t6Nm5NEzrMBy3E=",
//         price:1200,
//         location:"Calangute,goa",
//         country:"India",
//      });
//      await sampleListening.save();
//      console.log("data was saved")
//      res.send("sample was saved")

// });


app.get("/listening/new",(req,res)=>{
    res.render("listing/new.ejs");

})
app.get("/listening",wrapAsync(async(req,res)=>{
    let allListenings=await Listening.find({});
    // console.log("result",allListenings);
    res.render("listing/index.ejs",{allListenings});
}));
app.get("/listening/:id",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    let listing=await Listening.findById(id).populate("reviews");
    if(!listing){
        req.flash("error","Listing you requested for does not exist!")
        return res.redirect("/listening");
    }
    res.render("listing/show.ejs",{listing});
    // console.log("data:",listing);
}));
app.post("/listening",wrapAsync(async(req,res)=>{
    let results=listingSchema.validate(req.body)
    console.log("result:",results)
    const newListening=new Listening(req.body);
    console.log(req.body)
    await newListening.save();

    req.flash("success", "New Listing Created Successfully!");
    res.redirect("/listening")
})
);
app.get("/listening/:id/edit",wrapAsync(async(req,res)=>{
    let {id}=req.params;
    let listing=await Listening.findById(id).populate("reviews");
    res.render("listing/edit.ejs",{listing});

}));
app.put("/listening/:id",wrapAsync(async(req,res)=>{
    let { id }=req.params;
    await Listening.findByIdAndUpdate(id,{...req.body});
    res.redirect(`/listening/${id}`)

}))
app.delete("/listening/:id",wrapAsync(async(req,res)=>{
    let { id }=req.params;
    let deletedlisting=await Listening.findByIdAndDelete(id);
    console.log(deletedlisting);
    res.redirect("/listening");
}));
app.post("/listening/:id/review",validateReview,wrapAsync(async(req,res)=>{
    let listing=await Listing.findById(req.params.id)
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview)
    await newReview.save();
    await listing.save();

    res.redirect(`/listening/${listing._id}`);
    console.log("new review saved",newReview);

}))
app.delete("/listening/:id/reviews/:reviewId",wrapAsync(async(req,res)=>{
    let {id,reviewId}=req.params;
    await Listing.findByAndUpdate(id,{$pull:{review:reviewId}});
    await Review.findByIdAndDelete(reviewId);
    res.redirect(`/listening/${id}`);
}))
// app.use("/listing",listingRouter);
// app.use("/listings/:id/reviews",reviewRouter)
app.use("/",userRouter);


app.all(/.*/, (req, res,next) => {
    next(new ExpressError(404,"page not found"));
})
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong!"}=err;
        res.status(statusCode).render("error.ejs",{err})
    })
app.listen(port,()=>{
    console.log("we r running on port:",port)
})

let mongoose=require("mongoose")
let initData=require("./data.js");
const Listing = require("../models/listing.js");
main().then((res)=>{
    console.log("connected to db",res)
}).catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');

}
const initDB=async()=>{
    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);
    console.log("data wad initialized");

}
initDB();       
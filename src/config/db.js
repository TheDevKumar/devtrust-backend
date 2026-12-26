const mongoose = require("mongoose")
const connectToDB = async()=>{
  
  mongoose.connect(process.env.MONGO_URI)
  .then(()=>{
    console.log("Server is connected To DB")
  })
.catch(err => {
  console.log("Error connectingg to DB"  ,err)
  process.exit(1)
})
}

module.exports = connectToDB
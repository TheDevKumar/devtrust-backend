const dotenv = require("dotenv")
const app = require("./src/app.js")
const dns = require("dns")
const connectToDB = require("./src/config/db.js")
dotenv.config({
    path: './.env'
})

dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
])

connectToDB()


app.listen(3000, ()=>{
    console.log('Server is running on port 3000')
})



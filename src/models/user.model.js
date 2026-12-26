const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema({

    email:{
        type:String,
        required: [true, "Email Is Must Requried"],
        unique: [true, "Email already exist"],
        trim: true,
        lowercase: true,
        match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Please enter a valid email address']

    },

    username:{
        type:String,
        required: [true, "Username Is Must Requried"],
         unique: true
    },

    password:{
        type:String,
        required: [true, "Password Is Must Requried"],
        minlength: [6, "Password should be contain more than 6 character"],
        select: false
    },
    systemUser:{
        type: Boolean,
        default: false,
        immutable:true,
        select: false
    }

}, {timestamps: true})


userSchema.pre("save" , async function(next) {
    if(!this.isModified("password")){
        return 
    }

    const hash = await bcrypt.hash(this.password , 10)
    this.password = hash
    

    
})


userSchema.methods.comparePassword = async function (password) {
    
    return await bcrypt.compare(password, this.password)

}


const User = mongoose.model("User" , userSchema)

module.exports = User
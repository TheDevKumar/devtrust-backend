const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const emailService = require("../services/email.service")
const tokenBlackListModel = require("../models/blackList.model")

async function userRegisterController(req,res){

    const {email , password , username} = req.body


    const isExist = await userModel.findOne({
        email: email
    })

    if(isExist){
        return res.status(422).json({
            message: "User already exists with email",
            status: "failed"
        })
    }

    const user = await userModel.create({
        email, password , username
    })


    const token = jwt.sign({userId: user._id} , process.env.JWT_SECRET_TOKEN , {expiresIn: "3d"})



    res.cookie("token",  token)

    res.status(201).json({
        user:{
            email,
            _id: user._id,
            username,
            token
        },
        message: "User successfully created",
        status: "success"
        
    })

    await emailService.sendRegistrationEmail(user.email, user.username)

}


async function userLoginController(req,res){

    const {email , password} = req.body

    const user = await userModel.findOne({email}).select("+password")
    
    if(!user){
        res.status(404).json({
            message: "User Not Found"
        })
    }


    const IsPasswordCorrect = await user.comparePassword(password)
 
    if(!IsPasswordCorrect){
        res.status(401).json({
            message: "InCorrect Password , Try Again"
        })
    }


    const token = jwt.sign({userId: user._id} , process.env.JWT_SECRET_TOKEN , {expiresIn: "3d"})

      res.cookie("token",  token)

    res.status(201).json({
        user:{
            email,
            _id: user._id,
            token,
            name : user.username
        },
        message: "User successfully LogIn",
        status: "success"
        
    })

}


async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }



    await tokenBlackListModel.create({
        token: token
    })

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })

}



module.exports = {userRegisterController , userLoginController, userLogoutController}
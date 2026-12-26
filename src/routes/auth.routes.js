const express = require("express")
const authController = require("../controllers/auth.controller")

const router = express.Router()

router.route("/register").post(authController.userRegisterController)
router.route("/login").post(authController.userLoginController)

router.post("/logout", authController.userLogoutController)

module.exports = router
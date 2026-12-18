const express = require('express');
const { registrationController, loginController, verifyEmailController, forgotPassworController, resentPasswordController } = require('../controllers/authController');
const _ = express.Router();



_.post('/registration',registrationController)
_.post('/login',loginController)
_.post('/verify/:token',verifyEmailController)
_.post('/forgot-password',forgotPassworController)
_.post('/reset-password/:token',resentPasswordController)



module.exports = _
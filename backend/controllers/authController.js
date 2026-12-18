const User = require('../models/userSchema')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { verificationEmail, forgotPasswordEmail } = require('../utils/mailSender')


const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const passwordRegex = /(?=^.{8,}$)((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$"/


const registrationController = async (req, res) => {
    let { fullName, email, password, confirmPassword, terms } = req.body

    let existingUser = await User.findOne({ email: email })

    if (existingUser) {
        return res.status(400).json({
            success: false,
            message: 'User Already Exist'
        })
    }

    if (!fullName || !email || !password || !confirmPassword || !terms) {
        return res.status(400).json({
            success: false,
            message: 'Please Fill The All Field'
        })
    }

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please Enter A Valid Email'
        })
    }

    // if (!passwordRegex.test(password)) {
    //     return res.status(400).json({
    //         success: false,
    //         message: ' password has eight characters including one uppercase letter, one lowercase letter, and one number or special character'
    //     })
    // }

    if (password !== confirmPassword) {
        return res.status(400).json({
            success: false,
            message: 'Password Not Match'
        })
    }

    const hash = bcrypt.hashSync(password, 10);

    const user = await new User({
        fullName: fullName,
        email: email,
        password: hash,
        confirmPassword: confirmPassword,
        terms: terms
    }).save()


    let verificationToken = jwt.sign({
        _id: user._id,
        email: user.email,
        role: user.role,
    }, process.env.JWT_VERIFY_SECRET, {
        expiresIn: '7d'
    });

    verificationEmail(email, verificationToken)

    res.status(200).json({
        success: true,
        message: "Registratin Successful"
    })
}


const loginController = async (req, res) => {
    let { email, password } = req.body

    let existingUser = await User.findOne({ email: email })

    console.log("Email:", email);
    console.log("Existing User:", existingUser);
    if (!existingUser) {
        return res.status(400).json({
            success: false,
            message: 'Invalid Creadencial'
        })
    }

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Please Fill The All Field'
        })
    }

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Please Enter A Valid Email'
        })
    }

    let passCompare = bcrypt.compareSync(password, existingUser.password);
    console.log("Password Match:", passCompare);

    if (passCompare) {
        let accessToken = jwt.sign({
            _id: existingUser._id,
            email: existingUser.email,
            role: existingUser.role,
        }, process.env.JWT_VERIFY_SECRET, {
            expiresIn: '30d'
        });

        return res.status(200).json({
            success: true,
            message: 'Login Successfull',
            data: {
                _id: existingUser._id,
                fullName: existingUser.fullName,
                email: existingUser.email,
                role: existingUser.role
            },
            accessToken: accessToken
        })
    } else {
        return res.status(400).json({
            success: false,
            message: 'Invalid Credential'
        })
    }
}

const verifyEmailController = async (req, res) => {
    let { token } = req.params
    const decoded = jwt.verify(token, process.env.JWT_VERIFY_SECRET);

    await User.findByIdAndUpdate({ _id: decoded._id }, { isVerified: true })

    res.status(200).json({
        success: true,
        message: 'Email Verified'
    })


}

const forgotPassworController = async (req, res) => {
    let { email } = req.body
    let existingUser = await User.findOne({ email: email })

    if (!existingUser) {
        return res.status(400).json({
            success: false,
            message: 'User Not Found'
        })
    }

    let resetPasswordToken = jwt.sign({
        _id: existingUser._id,
        email: existingUser.email,
    }, process.env.JWT_VERIFY_SECRET, {
        expiresIn: '3d'
    });
    forgotPasswordEmail(email, resetPasswordToken)

    return res.status(200).json({
        success: false,
        message: 'Please Check Your Email For Reseting Password'
    })

}

const resentPasswordController = async (req, res) => {
    let { token } = req.params
    let { newPassword, confirmPassword } = req.body
    const decoded = jwt.verify(token, process.env.JWT_VERIFY_SECRET);


    if (decoded) {
        if (newPassword == confirmPassword) {
            const hash = bcrypt.hashSync(newPassword, 10);
            await User.findByIdAndUpdate({ _id: decoded._id }, { password: hash })
            return res.status(200).json({
                success: true,
                message: 'Passwrd Update Done'
            })
        } else {
            return res.status(200).json({
                success: true,
                message: 'Passwrd not Match'
            })
        }
    }

}


// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2YjI0MTU5MTcyNGI1MzhmOWVkOTU1ZjIiLCJlbWFpbCI6InRhbWFubmFoYXNhbm5hdmlsYUBnbWFpbC5jb20iLCJpYXQiOjE3OTc2MDk4NTMsImV4cCI6MTc5Nzg2OTA1M30.2ZHqObb52DgmYg5XmeKL1HEyHi-0D8MI5tWGHMVGbvk



module.exports = { registrationController, loginController, verifyEmailController, forgotPassworController, resentPasswordController }
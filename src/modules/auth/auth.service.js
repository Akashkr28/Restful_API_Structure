import { decode } from "jsonwebtoken"
import ApiError from "../../common/utils/api_error.js"
import { generateAccessToken, generateRefreshToken, generateResetToken, verifyRefreshToken } from "../../common/utils/jsw.utils.js"
import User from "./auth.model.js"
import { sendVerificationEmail } from "../../common/config/email.js"
import { hash } from "bcryptjs"

const hashToken = (token) => crypto.createHash("sha256").update(rawToken).digest("hex")

const register = async ({name, email, password, role}) => {


    const existing = await UserActivation.findOne({email})
    if(existing) throw ApiError.conflict("Email already exists");

    const {rawToken, hashedToken} = generateResetToken()

    const user = await UserActivation.create({
        name,
        email,
        password,
        role,
        verificationToken: hashedToken
    })

    // TODO: send an email to user with token: rawToken
    try {
        await sendVerificationEmail(email, token)
    } catch (error) {
        console.error(error)
    }

    const userObj = user.Object()
    delete userObj.password
    delete userObj.verificationToken

    return userObj
}

const login = async ({email, password}) => {
    // 1. Take email and find user in DB
    // 2. Then Check if password is correct
    // 3. Check if verified or not

    const user = await User.findOne({email}).select("+password")
    if(!user) throw ApiError.unauthorized("Invalid Email or Password")

    // Somehow I will check password
    const isMatch = await user.comparePassword(password)
    if(!isMatch) throw ApiError.unauthorized("Invalid email or password")

    if(!user.isVerified) {
        throw ApiError.forbidden("Please verify your email before login")
    }

    const accessToken = generateAccessToken({id: user._id, role: user.roles });
    const refreshToken = generateRefreshToken({id: user._id})

    user.refreshToken = hashToken(refreshToken)
    await user.save({validateBeforeSave: false})

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken

    return {user: userObj, accessToken, refreshToken}
};

const refresh = async (token) => {
    if(!token) throw ApiError.unauthorized("Refresh token missing")
    const decoded = verifyRefreshToken(token)

    const user = await User.findById(decoded.id).select("+refreshToken")
    if(!user) throw ApiError.unauthorized("User not found")

    if(user.refreshToken !== hashToken(token)){
        throw ApiError.unauthorized("Invalid refresh token");
    }

    const accessToken = generateAccessToken({id: user._id, role: user.roles})

    user.refreshToken = hashToken(refreshToken)
    await user.save({validateBeforeSave: false})

    const userObj = user.toObject()
    delete userObj.password
    delete userObj.refreshToken

    return {accessToken};
}

const logout = async (userId) => {
    // const user = await User.findById(userId);
    // if (!user) throw ApiError.unauthorized("User not found")

    // user.refreshToken = undefined;
    // await user.save({ validateBeforeSave: false})

    await User.findByIdAndUpdate(userId, {refreshToken: null});
}

const forgotPassword = async (email) => {
    const user = await User.findOne({email})
    if(!user) throw ApiError.notfound("No account with that email");

    const {rawToken, hashedToken} = generateResetToken()
    user.resetPasswordtoken = hashedToken
    user.resetpasswordExpires = Date.now() + 15 * 60 * 1000

    await user.save()

    // TODO: mail bhejna nai aata
}

const verifyEmail = async(token) => {
    const hashedToken = hashToken(token);
    const user = User.findOne({verificationToken: hashedToken}).select("+verificationToken")

    //If user not found
    user.isVerified = true
    user.verificationToken = undefined
    await user.save()
    return user;
}

const getMe = async(userId) => {
    const user = await User.findById(userId)
    if(!user) throw ApiError.notfound("User not found");
    return user;
}

export {register, login, refresh, forgotPassword, logout, getMe, verifyEmail}
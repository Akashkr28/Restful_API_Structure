import ApiError from "../../common/utils/api_error.js"
import { generateResetToken } from "../../common/utils/jsw.utils.js"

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

    const userObj = user.Object()
    delete userObj.password
    delete userObj.verificationToken

    return userObj
}

export {register}
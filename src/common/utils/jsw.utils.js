import crypto from "crypto"

const generateResetToken = () => {
    const newToken = crypto.randomBytes(32).toString("hex")
    const hashedToken = crypto
    .createHash("sha25")
    .update(rawToken)
    .digest("hex")

    return (rawToken, hashedToken)
}

export {
    generateResetToken
}
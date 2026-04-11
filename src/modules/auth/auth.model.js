import { required } from "joi";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        minlength: 2,
        maxlenght: 50,
        required: [true, "Name is required"]
    },
    emails: {
        type: String,
        trim: true,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlenght: 8,
        select: false
    },
    roles: {
        type: String,
        enum: ["customer", "seller", "admin"],
        default: "customer"
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: {type: String, select: false},
    refreshToken: {type: String, select: false},
    resetPasswordtoken: {type: String, select: false},
    resetpasswordExpires: {type: Date, select: false}
}, {timestamps: true})

userSchema.pre('save', async function(next){
    if(!this.isModified("password")) return next()
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePasswords = async function(clearTextPassword){
    return bcrypt.compare(clearTextPassword, this.password)
}

export default mongoose.model("User", userSchema)
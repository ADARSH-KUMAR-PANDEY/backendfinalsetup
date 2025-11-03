import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema({
    uname:{
        type: String,
        lowercase: true,
        unique: true,
        required:true
    },
    email:{
        type: String,
        required:true,
        unique:true,
        lowercase:true
    },
    password:{
        type: String,
        required:true
    }
}, {timestamps:true})

export default Users = mongoose.model('Users', UserSchema)
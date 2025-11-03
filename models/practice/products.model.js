import mongoose, { Schema } from "mongoose";

const Product= new Schema({
    name:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },
    price:{
        type:Number,
        required:true,
    },
    images:{
        type:String,
        required:true,
    },
    stock:{
        type:Number,
        required:true,
        default:0
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Users",
        required:true
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required:true
    },
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Users",
        required:true
    }
}, {timestamps:true})

export default Products = mongoose.model('Products', productSchema)
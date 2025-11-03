import mongoose, { Schema } from 'mongoose'

const orderItemSchema = new Schema({
    quantity:{
        type:Number,
        default:true,
        required:true
    },
    productId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Products",
        required:true
    }
})

const orderSchema = new Schema({
    orderPrice:{
        type: Number,
        required:true,
    },
    customer:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"Users",
        required:true
    },
    orderItems:{
        type: [orderItemSchema]
    },
    address:{
        type: String,
        required:true
    },
    status:{
        type:String,
        enum:['PENDING', 'DELIVERED', 'CANCELLED'],
        default:"PENDING"
    }
}, {timestamps:true})

export default Orders = mongoose.model("Orders", orderSchema)
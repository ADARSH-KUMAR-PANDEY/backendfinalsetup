import mongoose, { Schema } from "mongoose";

const subscriptionSchema = new Schema({
    subscriber:{
        type: Schema.Types.ObjectId, //user who is subscribing 
        ref: "User"
    }, 
    channel:{
        type: Schema.Types.ObjectId, //channel which is subscribed by subscriber
        ref: "User"
    },
    
}, {timestamps:true})

export default Subscription = mongoose.model("Subscription", subscriptionSchema)
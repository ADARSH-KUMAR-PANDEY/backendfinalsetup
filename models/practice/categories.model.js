import mongoose from 'mongoose'

const CategorySchema = new Schema({
    name:{
        type:String,
        required:true
    }
}, {timestamps:true})

export default Category = mongoose.model("Category", CategorySchema)
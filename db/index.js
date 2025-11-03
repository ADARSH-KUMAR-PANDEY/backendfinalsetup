import mongoose from 'mongoose';

import { collection_name } from '../src/constants.js';

const connectDB = async () => 
{
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${collection_name}`)    
        console.log(`mongo db data base connected . Host : ${connectionInstance.connection.host}`);
    } catch (error) {
        console.log("MONGODB connection FAILED !!")
        throw error
    }
}

export default connectDB
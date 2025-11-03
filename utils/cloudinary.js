import {v2 as cloudinary} from 'cloudinary'

import fs from 'fs'

import dotenv from 'dotenv';

dotenv.config({path:'./.env'})

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
})

// console.log(process.env.CLOUDINARY_CLOUD_NAME)

const uploadOnCloudinary=async (localFilePath)=>{
    try {
        if(!localFilePath) {
            return null;
        }

        //upload file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type:'auto'
        });
        
        //file has been uploaded successfully 
        console.log("file is uploaded on cloudinary", response)//your file url is here 
        return response;

    } catch (error) {
        console.log("cloudinery upload failed");
        fs.unlinkSync(localFilePath)//only remove the locally sasved temporary file as the upload  operation got failed
        return null;
    }
}

export {uploadOnCloudinary}
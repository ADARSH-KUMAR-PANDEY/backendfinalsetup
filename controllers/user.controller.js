import { asyncHandler } from './../utils/asyncHandler.js';
//import { ApiError } from './../utils/ApiError.js';
import User from './../models/users.model.js';

import { uploadOnCloudinary } from '../utils/cloudinary.js';

import { ApiResponse } from './../utils/ApiResponse.js';

import { ApiError } from '../utils/ApiError.js';

import jwt from "jsonwebtoken";

import { JsonWebTokenError } from 'jsonwebtoken';
import mongoose from 'mongoose';

const generateAccessAndRefreshToken = async (userId) => {
    try {

        //generation
        const user = await User.findById(userId) // iske bad sari details user me aa jaengi to ham 'user' use krenge na ki "User"
        const accessToken = user.generateAccessToken() // generate kiya model ke function ka use krke 
        const refreshToken = user.generateRefreshToken()

        //saving to database
        user.refreshToken = refreshToken //model k variable me apna token save kia 
        user.accessToken = accessToken
        await user.save({ validateBeforeSave: false }) // hamne validate false isiliye lagaya kyuki ye jab datab me save ho tab ye na check kre ki password jo required tha wo h ya nahi h kyuki hame pata h ham kya kr rahe h 

        //returning to function call 
        return { accessToken, refreshToken }
    } catch (error) {
        console.log("something went wrong while generating asccess and refresh token ")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    // 1. take data from front end
    // 2. check the data is not empty , its available
    // 3. validate the data
    // 4. check if user is not created -- by username and email
    // 5. check if images and coverimage is present
    // 6. upload the images on cloudinery and return response
    // 7. check the files are uploaded successfully
    // 8. then, entry in database and create user
    // 9. after creating user check if user is present in db
    // 10. return response to backend
    // 11. remove password and refresh token from the response
    // 12. send the data to the frontend

    const { userName, fullName, password, email } = req.body;

    if (!userName || !password || !fullName || !email) {

        throw new ApiError(400, "Enter all required data. ")

    }

    const existedUser = await User.findOne({
        $or: [{ userName: userName }, { email: email }]
    })

    if (existedUser) {
        throw new ApiError(400, "User with email or usrname already existes. ")
    }

    const avatarLocalPath = req.files?.avatar[0].path; // jaise req.body hoti h data k liye vaise hi multer req.files add kr deta h photos k liye  
    const coverImageLocalPath = req.files?.coverImage[0].path; // req.files me aapka kjjko image ka name diya hoga vo aur uska pahla parameter jisme path hota h req.files.name.[0].pat
    //console.log(coverImageLocalPath)

    if (!avatarLocalPath) {
        throw new ApiError(400, "Uploading avatar file is required . ")
    }

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Uploading CoverImage Local PAth file is required . ")
    }

    console.log("upload started !")
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    //const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!avatar) {
        throw new ApiError(400, "Uploading avatar file is required . ")
    }

    console.log("upload completed successfully!")

    const user = await User.create({ //crreating an entry using create method and it will crarte a new entry in mongo db database 
        fullName,
        avatar: avatar.url, //its validation done before of present no need of '?' 
        coverImage: coverImage?.url || "", //optional if present pass url if not make null "" using ? 
        email, //pass as it is as given by user
        password,
        userName: userName.toLowerCase() // i want lowercase
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"  // yaha pe hamne passoword or refreshtoken ko hata diya ye wierd syntax se -password method h select()
    )

    if (!createdUser) {
        throw new ApiError(500, "something went wrong while craeting a user. ")
    }

    return res.status(201).json(
        new ApiResponse(201, createdUser, "✅ User registered successfully")
    );

})

const loginUser = asyncHandler(async (req, res) => {

    // 1. user se data lo 
    // 2. usee validate karo or check karo data aya ya nahi  
    // 3. aya to database me check karo use rh kya 
    // 4. agar h to password check karo sahi h kya 
    // 5. password sahi h to access token and refresh token generate kro
    // 6. dono chizo ko front end me bhejo (cookies)
    console.log('entered');
    const { email, password, userName } = req.body;
    //const { userName, password, email } = req.body
    console.log(userName);
    if (!(userName || email)) {
        return new ApiError(400, "username or email is required.")
    }

    const user = await User.findOne({
        $or: [{ userName }, { email }]
    })

    if (!user) {
        throw new ApiError(404, "user does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(401, "INVALID PASSWORD")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id)
    // ye function upar defined h isi controller me jaha ye refresh token or access token generate krke return krta h 

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")
    const options = {
        httpOnly: true,  // ye cookies only server se manipulate hogi 
        secure: true
    }

    // user ko ham pahle res status bhejenge , cookies set karenge , json response me apires bhejenge 

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(200,
                { user: loggedInUser, accessToken, refreshToken },
                "user logged in successfully")
        )
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findOneAndUpdate(
        { _id: req.user._id },
        {
            $set: { refreshToken: undefined }
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(await new ApiResponse(200, {}, "logged out successfully"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {

    incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized Request, refreshToken not found")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)


        const user = await User.findById(decodedToken?._id)

        if (!user) {
            throw new ApiError(401, " INVALID REFRESH TOKEN ")
        }

        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, " Refresh Token is expired or used ")
        }

        const options = {
            httpOnly: true,
            secure: true
        }

        const { accessToken, newRefreshToken } = await generateAccessAndRefreshToken(user._id)

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", newRefreshToken, options)
            .json(
                new ApiResponse(200,
                    { accessToken, refreshToken: newRefreshToken },
                    "accessToken refreshed successfully. "
                )
            )
    } catch (error) {
        throw new ApiError(401, error?.message || "error while refreshing access token")
    }


})

const changeUserPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword, cnfPassword } = req.body

    if (newPassword !== cnfPassword) {
        ApiError(400, "confirm passowrd does not match")
    }

    const user = await User.findById(req.user?._id);

    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old Password")
    }

    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(
            new ApiResponse(200, "password changed successfully")
        )

})

const currentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(200, req.user, "current user fetched successfully")
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullName, email } = req.body

    if (!(fullName || email)) {
        ApiError(400, "fullname and email both are required")
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,
                email: email //both can be done 
            }
        },
        { new: true } //updated info is returned , this parameter is optional 
    ).select("-password")

    return res
        .status(200)
        .json(new ApiResponse(200, user, "Account details updated successfully"))
})

const updateUserAvatar = asyncHandler(async (req, res) => {

    //const {avatar} = req.file  //1 hi file h isiliye file not files

    const avatarLocalPath = req.file?.path  //because only 1 file therefore file not files ok

    if (!avatarLocalPath) {
        throw new ApiError(200, "avatar new file is missing.")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if (!avatar.url) {
        throw new ApiError(200, "error while uploading on avatar on  cloudinary")
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        { new: true }
    ).select("-password")

    res
        .status(200)
        .json(
            new ApiResponse(200, user, "Avatar image updated successfully. ")
        )

})

const updateUserCoverImage = asyncHandler(async (req, res) => {

    const coverImageLocalPath = req.file?.path

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Please cover image file to be uploaded")
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!coverImage.url) {
        throw new ApiError(400, "Error while uploading cover image to cloudinary")
    }

    const user = await findByIdAndUpdate(
        coverImageLocalPath,
        {
            $set: {
                coverImage: coverImage.url,
            }
        },
        { new: true }
    ).select("-password")

    res
        .status(200)
        .json(
            new ApiResponse(200, user, "Cover image updated successfully. ")
        )
})

const getUserChannelProfile = asyncHandler(async (req, res) => {

    //generally hame kisi channel ka profile dekhna hota h to ham uski url pe jate h or url me params se ham username extract kr lenge 
    const { userName } = req.params

    if (!userName?.trim()) {
        throw new ApiError(400, "username is missing")
    }

    const channel = await User.aggregate([
        {
            $match: {
                userName: userName?.toLowerCase()
            }
        },
        {
            $lookup: {                      //this is for how many subscribed to my channnel
                from: "subscriptions",
                localField: "_id",
                foreignField: "channel",
                as: "subscribers"
            }
        },
        {
            $lookup: {                     //this lookup for how many channels i have subscribed 
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedTo"
            }
        },
        {
            $addFields: {              // un sare fields me new field add kr dega 
                subscribersCount: {
                    $size: "$subscribers"
                },
                channelsSubscribedToCount: {
                    size: "$subscribedTo"
                },
                isSubscribed: {
                    $cond: {               //3 parameters
                        if: { $in: [req.user?._id, "$subscribers.subscriber"] },
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: {
                fullName: 1,
                userName: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                email: 1,
                coverImage: 1
            }
        }
    ])

    if (!channel?.length) {
        throw new ApiError(404, "Channel does not exist")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, channel[0], "user channel fetched successfully")
        )
})

const getWatchHistory = asyncHandler(async (req, res) => {
    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(req.user._id)
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory", 
                pipeline: [
                    {
                        $lookup:{
                            from:"users",
                            localField: "owner",
                            foreignField: "_id",
                            as:"owner",
                            pipeline:[
                                {
                                    $project:{
                                        fullName: 1,
                                        userName: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        }
                    },  //next is optional , done for frontend ki sahooliyat
                    {
                        $addFields:{
                            owner:{
                                $first: "$owner"
                            }
                        }
                    }
                ]
            }
        }
    ])

    return res
    .status(200)
    .json(
        new ApiResponse(200, user[0].watchHistory, "watchHistory fetched successfully" )
    )

})



export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeUserPassword,
    currentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
}


// const registerUser = asyncHandler( async (req,res) =>{


//     const {userName, email, fullName, password} = req.body
//     console.log("Email: ", email)

//     if(fullName==""){
//         throw new ApiError(400,"fullname is required")
//     }
//     if(email==""){
//         throw new ApiError(400,"email is required")
//     }
//     if(userName==""){
//         throw new ApiError(400,"username is required")
//     }
//     if(password==""){
//         throw new ApiError(400,"password is required")
//     }


//     User.findOne({
//         $or: [{ userName }, { email }]
//     })

//     if(existedUser) {
//         throw new ApiError (409, "User with email or userName is already present")
//     }

//     req.files?.avatar[0]?.path
// } )

// export {registerUser}
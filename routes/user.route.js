import { Router } from "express";
import { changeUserPassword, loginUser, logoutUser, refreshAccessToken, registerUser, updateAccountDetails, updateUserCoverImage,updateUserAvatar, getUserChannelProfile, getWatchHistory } from "../controllers/user.controller.js";

import {upload} from "./../middlewares/multer.middleware.js"; // file upload k liye function jo ki banaya hua h multer middleware me 
import { verifyJWT } from "../middlewares/auth.middleware.js"; //authenticate krenge ki user login h bhi ya nahi 

const router = Router()  //app ke jaise hi same ye bhi initialize hota h 

//#from/users idhar hi bulaya tha ab idhar jaise hi user ayega vaise hi ye ek route ka controller chalega vo kaise dekhp 
// router.route("/register").get(()=>{
//     console.log("hello get route working")
// })

// middleware user krne me kya hota h ki ham jo hamara middleware h user router ka use krte time hi controller k just pahle hi kr lete h with next 
// use : router.route("/route_name").method_name( middleware1, middleware2, middleware3, controller )
// eg: router.route("/register").post( validateMiddleware, checkRegisteredMiddleware, registerConroller )


router.route("/register").post(
    // just controller k pahle ye middleware likhna h image upload ke liye 
    upload.fields([
        {
            name:"avatar", // same name in frontend 
            maxCount:1
        },
        {
            name:"coverImage", //same name in frontend 
            maxCount:1
        }
    ])
    ,
    
    //yaha middleware khatam and controller chalu nmext
    
    registerUser)

router.route("/login").post(upload.none(),loginUser)

//secured routes 
router.route("/logout").post(verifyJWT,logoutUser)  

router.route("/refresh-token").post(upload.none(), refreshAccessToken)

router.route("/change-password").post(verifyJWT, changeUserPassword)

router.route("/fetch-current-user").get(verifyJWT, currentUser)

router.route("/update-account").patch(verifyJWT, updateAccountDetails)

// ham patch use krte h jab hame 1 hi user ka kuch krna ho varna post me sab users ka ho jata h 

router.route("/update-avatar").patch(  
    verifyJWT,
    upload.fields({
        name:"avatar",
        maxCount:1
    }),
    updateUserAvatar)

router.route("update-coverImage").patch(
    verifyJWT,
    upload.single("coverImage"),
    updateUserCoverImage)   

router.route("/c/:userName").get(verifyJWT, getUserChannelProfile)

router.route("/watchhistory").get(verifyJWT, getWatchHistory)

// verifyJWT pahle chcek karega ki user logged in h ya nahi agar logged in hoga to uske cookies me token honge varna nahi honge, or agar login  hoga tabhi to logout karenge kisi ko bhi thodi kr denge

// or ye middleware agar pass hoke next karega to hi logoutUser ka controller chalega 

export default router

// router.route("/register").get(registerUser)
// export default router


//like /user to app.js me likha h but uske andar ki sab routes yaha likhi hoti h to file thodi se clumsy ny hoti h 
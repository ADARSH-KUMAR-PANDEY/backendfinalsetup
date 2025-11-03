import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import User from "../models/users.model.js";

export const verifyJWT = asyncHandler(async (req, res, next) => { // tokens from cookies, and header Bearer token
    try {
        
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
        // kyuki hame token chachiye lekin header me agar token aya to wo is form me ata h "Bearer <space> Token" to hamne bearer<space> ko replace kr diya 

        //if token not available 
        if (!token) {
            throw new ApiError(401, "unauthorized request, token not available")
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user = await User.findById(decoded?._id).select("-password -refreshToken")

        if (!user) {
            throw new ApiError(401, "invalid access token")
        }

        req.user = user; // ye user ka detail hamne fetch kiya db me se upar dekho fir isko req me dal diya 

        //yaha pe hamne request me user ka asccess de diya vo logout me kam ayega jab ham access token key vagere clear karenge to kaha se db me se clear karenge vo ye user ka karenge 

        next() //important as it is middleware 

    } catch (error) {
        throw new ApiError(401, "invalid access token")
    }

})
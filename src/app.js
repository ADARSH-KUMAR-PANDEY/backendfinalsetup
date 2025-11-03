import express, { json } from 'express';
const app = express()

import path from 'path'
app.use(express.static(path.resolve('public')));


import cookieParser from 'cookie-parser';
import cors from 'cors';

const CORS_ORIGIN=process.env.CORS_ORIGIN

app.use(cors({origin: CORS_ORIGIN, credentials:true}))
app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({}))
//done above->   app.use(express.static('public'))
app.use(cookieParser())

//idhar import karo apne route ko 
import userRouter from './../routes/user.route.js'


//declaration

//kyuki hamne chizo ko alag alag jagah rakha h or export kr rahe h routes ko isiliye ham yaha app.get nahi app.use jaise kam krte h 
//pahla h ki konse route pe ye kam karega aur dusra arg h ki konsa router aap activate krna chahate ho 
// mtlb ki jaise hi koi '/users' type karega to ye use userRouter ka control de dega ab jaise hi userRouter ka conrol mila 
//to vo userRouter file me chala jaega ab tum bhi jao users.router.js me vaha explaination likha h #fromapp/users tag k sath

//app.use("/users", userRouter) 

//route kuch aisa aaayega http://localhost:8000/users/register main /users h jo users ke router ka control dega uske bad users.router.js me /register hoga vo kam karega 
//yaha pe route ek bar hi banaunga / users ka /customers ka /videos ka uske sub routes jo honge vo router file me hone 
// eg k liye users.router.js me bahut routes honge jaise /login /register aisa sab 

//ham /api/v1/users use krenge kyuki ye indusry ki standard practice h version batana or api batana ok

app.use("/api/v1/users", userRouter)
//    http://api/v1/users/register aise kam hoga 

export default app
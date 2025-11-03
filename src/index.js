import dotenv from 'dotenv';

dotenv.config({path:'./.env'})
const PORT = process.env.PORT || 3001

import app from './app.js'

import connectDB from '../db/index.js'


connectDB()
.then(()=>{
    app.listen(PORT)
    console.log(`app is listening on port : ${PORT}`)
})
.catch((err)=>{
    console.log("ERRR: (src-index)" , err)
    throw err
})




// app.get('/', (req,res) => {
//     res.send('homepage')
// })

// app.get('/about', (req,res) => {
//     res.send('about page')
// })

// app.get('/contactus', (req,res) => {
//     res.send('constact us')
// })

// app.listen(process.env.PORT, ()=>{
//     console.log(`server started at ${PORT}`)
// })
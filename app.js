const express=require('express');
const morgan=require('morgan')
//since we set cookies to hold token now it will send on browser so how to parse that'
//one thing for cookies when we send it we can only use on the same backend domain server not matter we are using cors or not to solve it in our frontend react code go to package.json set proxy to the current url
const cookieParser=require('cookie-parser')
const cors=require('cors');
//by the use of cors we want to make our frontend avilable for any frontend domain call
//by the use of this we dont need to write try and catch in every route
const fileUpload=require('express-fileupload')
//to perform file uploading
require('express-async-errors')
require('dotenv').config();


const app=express();
const connectDB=require('./db/connect')
const notFound=require('./middleware/not-found')
const errorHandler=require('./middleware/error-handler')


app.use(morgan('tiny'))
//tiny is method that defines how much data will it show
app.use(express.json());
// app.use(cookieParser())
app.use(cookieParser(process.env.JWT_SECRET))
app.use(fileUpload());
app.use(express.static('./public'));
//for the front end
// app.use(express.static('../final-front-end/front-end'))
app.use(cors())

//router
const authRouter=require('./routes/authRoutes')
const userRouter=require('./routes/userRoutes')
const productRouter=require('./routes/productRoutes')
const reviewRouter=require('./routes/reviewRoutes')
const orderRouter=require('./routes/orderRoutes')
app.get('/',(req,res)=>{
    //if we get cookie by the res.cookie in authcontroller register function later browser will automatically sends cookies to each router
    // console.log(req.cookies);
    // once we sign cookies it will be avialable in signed cookies
    console.log(req.signedCookies) 
res.send('<h3>Hello world</h3>')
})

app.use('/api/v1/auth',authRouter)
app.use('/api/v1/users',userRouter)
app.use('/api/v1/products',productRouter);
app.use('/api/v1/reviews',reviewRouter);
app.use('/api/v1/orders',orderRouter)
app.use(notFound)
app.use(errorHandler)
//if there is no route notFound will be invoked 
//if inside any route we throw error then errorHandler will get invoked



const start=async()=>{
    try {
        const port=process.env.PORT||5000;
        await connectDB(process.env.MONGO_URI);
        app.listen(port,()=>{
            console.log(`server is listening on port ${port}`)
        })
    } catch (error) {
        console.log(`unable to connectDB`)
    }
}
start();
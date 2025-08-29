const User=require('../models/User')
const {StatusCodes}=require('http-status-codes')
require('dotenv').config();
// const jwt=require('jsonwebtoken');
const  {
  CustomAPIError,
  UnauthenticatedError,
  NotFoundError,
  BadRequestError,
}=require('../errors/index')


const {createJWT,isTokenValid,attachCookiesToResponse}=require('../utils/jwt')
const register=async(req,res)=>{
    //check no copy of email
    const {email,name,password}=req.body;
    const EmailExist=await User.findOne({email})
    if(EmailExist){
        throw new BadRequestError('email already exist')
    }
    //mark first register as admin
    const isFirstAccount=await User.countDocuments({})===0;
    const role=isFirstAccount?'admin':'user'
    
const user=await User.create({name,email,password,role});
// role will be surpassed because at every register we want role as user
const tokenUser={name:user.name,id:user._id,role:user.role}
// const token=jwt.sign(tokenUser,process.env.JWT_SECRET,{expiresIn:process.env.JWT_TIME})
//move jwt sign functionality to utils

// const token=createJWT({payload:tokenUser});

//there is two way first one to send token in response and store in local storage for further request other is to do using cookies
// res.status(StatusCodes.CREATED).json({user:tokenUser,token});
// const oneDay=24*60*60*1000;
// res.cookie('token',token,{httpOnly:true,expires:new Date(Date.now()+oneDay)});


attachCookiesToResponse({res,user:tokenUser});//this functionality attaches cookies to my res
res.status(StatusCodes.CREATED).json({user:tokenUser});
}
const login=async(req,res)=>{
const {email,password}=req.body;
if(!email||!password){
  throw new BadRequestError('please fill required credential')
}
const user=await User.findOne({email});
if(!user){
  throw new BadRequestError('Not register')
}
const check=await user.comparePassword(password)
if(!check){
   throw new BadRequestError('Invalid password')
}
const tokenUser={name:user.name,id:user._id,role:user.role}
attachCookiesToResponse({res,user:tokenUser})
res.status(StatusCodes.CREATED).json({user:tokenUser});
}
const logout=async(req,res)=>{
res.cookie('token','logout',{httpOnly:true,expires:new Date(Date.now()+5*1000)});
//cookie name should be same it will expires in 5 seconds
res.send('logout successfull');
}
module.exports={register,login,logout}
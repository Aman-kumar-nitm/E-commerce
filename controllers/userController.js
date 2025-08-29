const User=require('../models/User')
const CustomError=require('../errors/index');
const { StatusCodes } = require('http-status-codes');
const generateTokenUser=require('../utils/createTokenUser');
const { attachCookiesToResponse } = require('../utils/jwt');
const checkPermission=require('../utils/checkPermission')

const getAllUsers=async(req ,res)=>{


    const allUser=await User.find({role:'user'}).select('-password');
    // it will remove password
    if(!allUser){
        throw new CustomError.NotFoundError('No user found with role User')
    }
    res.status(StatusCodes.OK).json({allUser});
}
const getSingleUsers=async(req ,res)=>{
//now problem will be if admin is logged in and susan has id of peter she can see peter and we dont want that


    const user=await User.findOne({_id:req.params.id}).select('-password');
    if(!user){
        throw new CustomError.NotFoundError('No user found with role User')
    }

    checkPermission(req.user,user._id);
    res.status(StatusCodes.OK).json({user});
}
const showCurrentUser=async(req ,res)=>{

   //since we reload sometime website so this route is check after reload still user exist or went away
    res.status(StatusCodes.OK).json({user:req.user})
}

// update user using findoneandupdate
const updateUser=async(req ,res)=>{
    const {name,email}=req.body;
    if(!email||!name){
        throw new CustomError.BadRequestError('please provide both email and name')
    }
    const user=await User.findOneAndUpdate({_id:req.user.userId},{name,email},{new:true,runValidators:true})
    const tokenUser=await generateTokenUser(user);
    attachCookiesToResponse({res,user:tokenUser});
    res.status(StatusCodes.OK).json({user:tokenUser})
}

//update user with user.save()
// const updateUser=async(req ,res)=>{
//     const {name,email}=req.body;
//     if(!email||!name){
//         throw new CustomError.BadRequestError('please provide both email and name')
//     }
//     const user=await User.findOne({_id:req.user.userId});
//     user.email=email;
//     user.name=name;
//     await user.save();
//     //by using this first password will hash due to first it will run schema pre save hook so password length will be large enough and then run validators so password length will exceed and later we cannot login due to two time running presave hook
//     //fix of this is go to models presave and write if we are modifying password then only hash it
//     const tokenUser=await generateTokenUser(user);
//     attachCookiesToResponse({res,user:tokenUser});
//     res.status(StatusCodes.OK).json({user:tokenUser})
// }

const updateUserPassword=async(req ,res)=>{
   const {oldPassword,newPassword}=req.body;
   if(!oldPassword||!newPassword){
    throw new CustomError.BadRequestError('please provide both fields');
   }
   const user=await User.findOne({_id:req.user.userId});
   const isMatch=user.comparePassword(oldPassword);
   if(!isMatch){
    throw new CustomError.UnauthenticatedError('old password does not match')
   }
   user.password=newPassword;
   await user.save();
   res.status(StatusCodes.ACCEPTED).json({user});
}
module.exports={getAllUsers,getSingleUsers,showCurrentUser,updateUser,updateUserPassword}
const jwt=require('jsonwebtoken');
const express=require('express')
require('dotenv').config();
const createJWT=({payload})=>{
   const token=jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:process.env.JWT_TIME}) ;
   
   return token;
}
const isTokenValid=({token})=>{
    return jwt.verify(token,process.env.JWT_SECRET)
}

const attachCookiesToResponse=({res,user})=>{
    const token=createJWT({payload:user});
    const oneDay=24*60*60*1000;
    res.cookie('token',token,{httpOnly:true,expires:new Date(Date.now()+oneDay),secure:process.env.NODE_ENV==='production',
        signed:true
    });
    //secure restricts user to send cookies only on browser(https) which is good we want secure as true only at production time
    //signed cookie is visible with signed that can detect whether client had modified it
//    res.json({user}); we can send here or in register functionality

}
module.exports={createJWT,isTokenValid,attachCookiesToResponse}
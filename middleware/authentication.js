const customErr=require('../errors')
const {isTokenValid}=require('../utils/jwt')

const authenticateUser=async(req,res,next)=>{
const token=req.signedCookies.token;

if(!token){
throw new customErr.UnauthenticatedError('invalid token or expired token')
}
try {
    const payload=isTokenValid({token});
    // console.log(payload);
    req.user={name:payload.name,role:payload.role,userId:payload.id};
    next()
} catch (error) {
    throw new customErr.UnauthenticatedError('authentication invalid')
}


}

const authorizePermission=async(req,res,next)=>{
//inside req.user.role we can get whether he is admin or not

console.log(req.user);
const {role}=req.user;
if(role==='admin'){
next();
}else{
    throw new customErr.UnauthorizedError('you are not allowed to access this')
}
}


// const authorizePermission=async(...rest)=>{
// //inside req.user.role we can get whether he is admin or not

// return (req,res,next)=>{
// const {role}=req.user;
// if(!rest.include(role)){
//  throw new customErr.UnauthorizedError('you are not allowed to access this')
// }next()
// }
// }

module.exports={authenticateUser,authorizePermission};
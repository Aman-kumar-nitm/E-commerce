
const CustomError=require('../errors')

const checkPermission=(reqUser,ressourceUserID)=>{
    if(reqUser.role==='admin'){
        return;
    }
    if(reqUser.userID===ressourceUserID.toString()){
        return;
    }

    throw new CustomError.UnauthenticatedError('you are not permitted to access this route')
}

module.exports=checkPermission;
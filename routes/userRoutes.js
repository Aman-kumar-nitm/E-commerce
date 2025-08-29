const express=require('express')
const router=express.Router();
const {authenticateUser,authorizePermission}=require('../middleware/authentication')
const {getAllUsers,getSingleUsers,showCurrentUser,updateUser,updateUserPassword}=require('../controllers/userController')

router.route('/').get(authenticateUser,authorizePermission,getAllUsers)
// router.route('/').get(authenticateUser,authorizePermission(student,teacher),getAllUsers) when multiple role is allowed to access that
router.route('/showMe').get(authenticateUser,showCurrentUser)
router.route('/updateUser').patch(authenticateUser,updateUser);
router.route('/updateUserPassword').patch(authenticateUser,updateUserPassword)

router.route('/:id').get(authenticateUser,authorizePermission,getSingleUsers)
//this must be written at bottom otherwise when we will call /showme it treats showme as id 
module.exports=router;
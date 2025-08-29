const Review=require('../models/review')
const Product=require('../models/Product')
const {StatusCodes}=require('http-status-codes')
const CustomError=require('../errors/index')
const checkPermission=require('../utils/checkPermission')
const createReview=async(req,res)=>{
    // console.log(req.body);
   const {product:productId}=req.body;
   //check product exist or not
   const isValidProduct=await Product.findOne({_id:productId})
   if(!isValidProduct){
    throw new CustomError.BadRequestError('no such product exist')
   }
   //check whether already submitted or what
   const alreadySubmitted=await Review.findOne({product:productId,user:req.user.userId});
   if(alreadySubmitted){
    throw new CustomError.BadRequestError('already review is submitted')
   }
   req.body.user=req.user.userId;
   const review=await Review.create(req.body);
   res.status(StatusCodes.CREATED).json({review});
}
const getAllReviews=async(req,res)=>{

    // const reviews=await Review.find({}); we want more thing in this
    const reviews=await Review.find({}).populate({path:'product',select:'name price company'});
    //different way of doing same thing is given below
    res.status(StatusCodes.OK).json({reviews});

}
const getSingleReview=async(req,res)=>{
    const {id:reviewId}=req.params;
   
    const reviews=await Review.findOne({_id:reviewId});
     if(!reviews){
        throw new CustomError.BadRequestError('no review with this id')
    }
      res.status(StatusCodes.OK).json({reviews});
}
const updateReview=async(req,res)=>{
const {id:reviewId}=req.params;
const {title,rating,comment}=req.body;
    const isReview=await Review.findOne({_id:reviewId});
    if(!isReview){
        throw new CustomError.NotFoundError('not found review')
    }
    checkPermission(req.user,isReview.user)
    isReview.title=title;
    isReview.comment=comment;
    isReview.rating=rating;
    // const review=await Review.findOneAndUpdate({_id:reviewId},isReview,{new:true,runValidators:true});
    await isReview.save();
    res.status(StatusCodes.OK).json({isReview});
}
const deleteReview=async(req,res)=>{
    const {id:reviewId}=req.params;
    const isReview=await Review.findOne({_id:reviewId});
    if(!isReview){
        throw new CustomError.NotFoundError('not found review')
    }
    checkPermission(req.user,isReview.user)
    const review=await Review.remove(isReview);
    res.status(StatusCodes.OK).json({msg:'success review removed'});


}
const getSingleProductReview=async(req,res)=>{
    const {id:productId}=req.params;
    const reviews=await Review.find({product:productId});
    res.status(StatusCodes.OK).json({reviews,count:reviews.length})

}
module.exports={createReview,getAllReviews,getSingleReview,updateReview,deleteReview,getSingleProductReview}
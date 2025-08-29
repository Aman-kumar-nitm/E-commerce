const Product=require('../models/Product')
const {StatusCodes}=require('http-status-codes')
const customErr=require('../errors')
const path=require('path')
const createProduct=async(req,res)=>{
    //we want to attach current user with the created user so
    req.body.user=req.user.userId;
    const products=await Product.create(req.body);
    res.status(StatusCodes.CREATED).json({products});

}
const getAllProducts=async(req,res)=>{
    const products=await Product.find({});
    
    res.status(StatusCodes.OK).json({products,count:products.length});

}
const getSingleProduct=async(req,res)=>{
    console.log(req.params);
    const {id}=req.params;
    // const products=await Product.findOne({_id:id}); now we want for that product we can get review too since in the review product reference was there so we used populate but in product model no references to review
//to acheive this go too product model and write {toJson:{virtuals:true},toObject:{virtuals:true}}
const products=await Product.findOne({_id:id}).populate('reviews');
    if(!products){
        throw new customErr.NotFoundError('no product');
    }
res.status(StatusCodes.OK).json({products})
}
const updateProduct=async(req,res)=>{
    const {id:productId}=req.params;
    const products=await Product.findOneAndUpdate({_id:productId},req.body,{new:true,runValidators:true});
    if(!products){
        throw new customErr.NotFoundError('no product updated')
    }
    res.status(StatusCodes.OK).json({products})
}
const deleteProduct=async(req,res)=>{
    const {id:productId}=req.params;
    const products=await Product.findOne({_id:productId});
    if(!products){
        throw new customErr.NotFoundError('no product deleted')
    }
    await products.remove();
    //question is why did not we use delete because deleteone will not call predelete hook delete to delete its corresponding reviews same for save
    res.status(StatusCodes.OK).json({products})
}
const uploadImage=async(req,res)=>{
    // console.log(req.files);
    if(!req.files){
        throw new customErr.BadRequestError('no file uploaded')
    }
    const productImage=req.files.image;
    console.log(productImage);
    if(!productImage.mimetype.startsWith('image')){
        throw new customErr.BadRequestError('please upload image');
    }
    const maxSize=1024*1024;
    if(productImage.size>maxSize){
        throw new customErr.BadRequestError('large image size should be less than 1mb')
    }
    const imagePath=path.join(__dirname,'../public/uploads/'+`${productImage.name}`);
    await productImage.mv(imagePath);
    res.status(StatusCodes.OK).json({image:`/uploads/${productImage.name}`})
}
module.exports={createProduct,getAllProducts,getSingleProduct,updateProduct,deleteProduct,uploadImage}
const Order=require('../models/Order')
// const Review=require('../models/review')
const Product=require('../models/Product')
const {StatusCodes}=require('http-status-codes')
const CustomError=require('../errors/index')
const checkPermission=require('../utils/checkPermission')
const getAllOrders=async(req,res)=>{
    //this is for admin only which will be checked by middleware authorize permission
    const orders=await Order.find({});
    res.status(StatusCodes.OK).json({orders});
}
const getSingleOrder=async(req,res)=>{
    const {id:orderId}=req.params;
    
    const order=await Order.findOne({_id:orderId});
    if(!order){
        throw new CustomError.NotFoundError('no order exist')
    }
    checkPermission(req.user,order.user);//check the guys who is accessing is same or not
       res.status(StatusCodes.OK).json({order});
}
const getCurrentUserOrders=async(req,res)=>{
    //through authorization req.user will have id and we want the current user ka all order
    const orders=await Order.find({user:req.user.userId});
res.status(StatusCodes.OK).json({orders});
}
const fakeStripeAPI=async({amount,currency})=>{
    const client_secret='some random value'
    return {client_secret,amount};
}
const createOrder=async(req,res)=>{
    //user is already authorized so set user.id and then create order
    const {tax,shippingFee,cartItems}=req.body;
    if(!cartItems || cartItems.length<1){
        throw new CustomError.BadRequestError('empty cart items or not cart item')
    }
    if(!tax || !shippingFee){
        throw new CustomError.BadRequestError('no tax or shipping fee must be provided')
    }
    //if everything is there then check if product exist in data base 
    let orderItem=[];
    let subtotal=0;

    //since we have to perform await do for of loop
    for(const item of cartItems){
        const dbPdt=await Product.findOne({_id:item.product});
        if(!dbPdt){
            throw new CustomError.NotFoundError('pdt  given is not found in database')
        };
        const {name,price,image,_id}=dbPdt;
        const singleOrderItem={
            amount:item.amount,
            name,
            price,
            image,
            product:_id
        }
        orderItem=[...orderItem,singleOrderItem]
        subtotal+=(price*item.amount);
    }
    // console.log(orderItem);
    // console.log(subtotal);

const total=subtotal+tax+shippingFee;
//get client secret
const paymentIntent=await fakeStripeAPI({amount:total,currency:'usd'});

const order=await Order.create({orderItem,subTotal:subtotal,total,tax,shippingFee,clientSecret:paymentIntent.client_secret,user:req.user.userId});
res.status(StatusCodes.OK).json({order});
}
const updateOrder=async(req,res)=>{
     const {id:orderId}=req.params;
    const {paymentIntentId}=req.body;
    const order=await Order.findOne({_id:orderId});
    if(!order){
        throw new CustomError.NotFoundError('no order exist')
    }
    checkPermission(req.user,order.user);//check the guys who is accessing is same or not
    order.paymentIntentId=paymentIntentId;
    order.status='paid',
    await order.save();
       res.status(StatusCodes.OK).json({order});
}
module.exports={getAllOrders,getSingleOrder,getCurrentUserOrders,createOrder,updateOrder}
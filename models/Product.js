const mongoose=require('mongoose');
const ProductSchema=new mongoose.Schema({
    name:{
        type:String,
        trim:true,
        required:[true,'please provide product name'],
        maxlength:[100,'too large product name'],
    },
    price:{
        type:Number,
        required:[true,'please provide price'],
        default:0,
    },
    description:{
        type:String,
        required:[true,'please provide description'],
        maxlength:[1000,'too large description'],
    },
    image:{
        type:String,
       
        default:'/uploads/almirah.jpg'
    },
    category:{
        type:String,
        required:[true,'please provide cateogry'],
        enum:['office','kitchen','bedroom']
    },
    company:{
        type:String,
        required:[true,'please provide company'],
        enum:{
            values:['ikea','liddy','macros'],
            msg:'{VALUE} is not supported'
        }
    },
    colors:{
        type:[String],
         default:['#222'],
        required:true,
    },
    featured:{
        type:Boolean,
        default:false,
    },
    freeShipping:{
        type:Boolean,
        default:false,
    },
    inventory:{
        type:Number,
        required:[true,'please provide price'],
        default:15,
    },
    averageRating:{
        type:Number,
        default:0,
    },
    noOfReview:{
        type:Number,
        default:0,
    },
    user:{
        type:mongoose.Types.ObjectId,
        ref:'User',
        required:true,
    }
},{timestamps:true,toJSON:{virtuals:true},toObject:{virtual:true}})

ProductSchema.virtual('reviews',{
    ref:'Review',
    localField:'_id',
    foreignField:'product',
    justOne:false,
})
ProductSchema.pre('remove',async function(){
    await this.model('Review').deleteMany({product:this._id})
})
//when we remove pdt we want to delete all review of it


module.exports=mongoose.model('Product',ProductSchema )

// {timestamps:true} tells Mongoose to automatically add createdAt and updatedAt fields.
//{toJSON:{virtuals:true},toObject:{virtual:true}} is because we want with product their related review can also be accessed

// ProductSchema.virtual('reviews',{
//     ref:'Review',
//     localField:'_id',
//     foreignField:'product',
//     justOne:false,
//      match:{rating:5} will return those review has rating 5
// })
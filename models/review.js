const mongoose=require('mongoose')
const User=require('./User')
const { ObjectId } = mongoose.Types;
const Product=require('./Product')
const ReviewSchema=new mongoose.Schema({
    rating:{
        type:Number,
        min:1,
        max:5,
        required:[true,'please provide rating']
    },
    title:{
        type:String,
        trim:true,
        required:[true,'please provide title'],
        maxlength:100,
    },
    comment:{
        type:String,
         required:[true,'please provide comment'],
    },
    user:{
            type:mongoose.Types.ObjectId,
            ref:'User',
            required:true,
        },
    product:{
            type:mongoose.Types.ObjectId,
            ref:'Product',
            required:true,
        }


    
},{timestamps:true})
//now we want one user can rate only once for a single product 
ReviewSchema.index({user:1,product:1},{unique:true})

ReviewSchema.statics.calculateAverageRating=async function(ProductId){
    const result=await this.aggregate([
  {
    $match: {
      product: new ObjectId(ProductId)
    }
  }, {
    $group: {
      _id: null, 
      averageRating: {
        $avg: "$rating"
      }, 
      noOfReview: {
        $sum: 1
      }
    }
  }
])
console.log(result);
try {
  await this.model('Product').findOneAndUpdate({_id:ProductId},{averageRating:Math.ceil(result[0]?.averageRating||0),noOfReview:Math.ceil(result[0]?.noOfReview||0)})
} catch (error) {
  console.log(error);
}
}
//watch lect 330 for understanding gui version
ReviewSchema.post('save',async function(){
     //calling method this hook will call after save is done
     await this.constructor.calculateAverageRating(this.product)
})
ReviewSchema.post('remove',async function(){
    //find avg rating
      await this.constructor.calculateAverageRating(this.product)
})
//if we want to write a function in schema and use it in schema syntax will be ReviewSchema.statics.calculateAvg=async function() while if we want to call from controller reviewSchema.methods.comparePassword=async function()
module.exports=mongoose.model('Review',ReviewSchema)
const mongoose=require('mongoose')
mongoose.set('strictQuery', true);
const validator=require('validator')

//library responsible for hashing password
const bcrypt=require('bcryptjs')
const UserSchema=new mongoose.Schema({
    name:{type:String,
        required:[true,'name must be provided'],
        minlength:3,
        maxlength:50,
    },
    email:{type:String,
       unique:true,
        required:[true,'email field is empty'],
        validate:{
            validator:validator.isEmail,
            message:'please provide valid email'
        }
    },
    password:{type:String,
        required:[true,'password must be provided'],
       minlength:6,
       maxlength:12
    },
    role:{
        type:String,
        enum:['admin','user'],
        default:'user'
    }
})
// before save the password we want to hash it dont want to save as a string this points to the user arrow function wont work here
UserSchema.pre('save',async function(){
    //for update user using await user.save() method restricting hashing password if we dont want to modify it
//     if(this.isModified('password')){
//         const salt=await bcrypt.genSalt(10);
// this.password=await bcrypt.hash(this.password,salt)
//     }
const salt=await bcrypt.genSalt(10);
this.password=await bcrypt.hash(this.password,salt)
})
//now compare password
UserSchema.methods.comparePassword =async function(candidatePassword){
const isMatch=await bcrypt.compare(candidatePassword,this.password);
return isMatch;
}
module.exports=mongoose.model('User',UserSchema)
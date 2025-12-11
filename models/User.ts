import mongoose,{Schema, models, model} from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser{
    email: string;
    name: string;
    password: string;
    _id?: mongoose.Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
    Role?: string;
}

const userSchema = new Schema<IUser>({
    email: {type: String,required: true,unique: true},
    password: {type: String,required: true},
    name: {type: String,required: true},
})

userSchema.pre("save", async function(next){
    if(this.isModified("password")){
        this.password= await bcrypt.hash(this.password,10)
    }
    next;
});

const User = models?.User || model<IUser>("User",userSchema);
export default User;
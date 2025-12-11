import mongoose, { Schema, models, model } from "mongoose";

export interface IPayment {
    user: string;
    amount: number;
    _id?: mongoose.Types.ObjectId;
}
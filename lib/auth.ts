import { AuthOptions, NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { dbConnect } from "./db";
import bcrypt from "bcryptjs";
import User from "@/models/User";
export const authOptions: AuthOptions ={
    providers:[
        GoogleProvider({
            clientId:process.env.GOOGLE_CLIENT_ID!, //forced for acceptance
            clientSecret:process.env.GOOGLE_CLIENT_SECRET!, //forced for acceptance
        }),
        CredentialsProvider({
            name:"Credentials",
            credentials:{
                name:{label:"Name",type:"text",placeholder:"Enter your name"},
                email:{label:"Email",type:"text",placeholder:"Enter your email"},
                password:{label:"Password",type:"password",placeholder:"Enter your password"}
            },
            async authorize(credentials,req){
                if(!credentials?.email || !credentials?.password||!credentials?.name){
                    throw new Error("Invalid credentials/mmissing fields");
                }
                try{
                    await dbConnect()
                    const user = await User.findOne({email:credentials.email});
                    //check if user exists
                    if(!user){
                        throw new Error("User not found with this email");
                    }
                    //check if password is correct
                    const isValid = await bcrypt.compare(credentials.password,user.password);
                    if(!isValid){
                        throw new Error("Invalid password");
                    }
                    return{
                        id:user._id.toString(),
                        name:user.name,
                        email:user.email
                    }
                }catch(error){
                    console.error("Auth error:",error);
                    throw error
                }

            }
           
        })
    ],
    pages:{
        signIn:"/login",
        error:"/login"
    },
    session:{
        strategy:"jwt",
        maxAge:30*24*60*60, //30 days
    },
    secret:process.env.NEXTAUTH_SECRET,
};
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";

export async function POST(request:Request){
    await dbConnect();
    try{
        const { username, email, password } = await request.json();
        const existingUserVerifiedByUsername = await UserModel.findOne({username, isVerified:true})

        if(existingUserVerifiedByUsername){
            return Response.json({
                success: false,
                message: "Username is already taken"
            }, {
                status: 400
            })
        }       

        const existingUserVerifiedByEmail = await UserModel.findOne({email})
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
        if(existingUserVerifiedByEmail){
            if(existingUserVerifiedByEmail.isVerified){
                return Response.json({
                    success: false,
                    message: "Email is already registered"
                }, {
                    status: 400
                })
            }else{
                existingUserVerifiedByEmail.username = username;
                existingUserVerifiedByEmail.password = await bcrypt.hash(password, 10);
                const expiryDate = new Date()
                expiryDate.setHours(expiryDate.getHours() + 1);
                existingUserVerifiedByEmail.verifyCode = verifyCode;
                existingUserVerifiedByEmail.verifyCodeExpires = expiryDate;
                await existingUserVerifiedByEmail.save();
            }
        }else{
            const hashedPassword = await bcrypt.hash(password, 10);
            const expiryDate = new Date()
            expiryDate.setHours(expiryDate.getHours() + 1);

           const  newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifyCode,
                verifyCodeExpires: expiryDate,
                isVerified: false,  
                isAcceptingMessages: true,
                messages: []
            })

            await newUser.save();
        }

        // Send verification email
        const emailResult = await sendVerificationEmail(email, username, verifyCode);

        if(!emailResult.success){
            return Response.json({
                success: false,
                message: emailResult.message
            }, {
                status: 500
            })
        }

         return Response.json({
                success: true,
                message: "User registered successfully. Please check your email for the verification code."
            }, {
                status: 201
            })

    }catch(error){
    console.error("Error registering user", error);
    return Response.json({
        success: false,
        message: "Error registering user"
    }, {
        status: 500
    })
    }

}
import { resend } from "@/lib/reSend";
import VerificationEmail  from "../../emails/verificationEmail";
import { APIResponse } from "@/types/ApiResponse";

export async function sendVerificationEmail(email: string, username: string, VerifyCode: string): Promise<APIResponse> {
    try{
        await resend.emails.send({
            from: "onboarding@resend.dev",               
            to: email,
            subject: "Verify your email for Anonymous Message",
            react: VerificationEmail({ username, otp: VerifyCode })
        });

         return {
            success: true,
            message: "Email sent successfully"
        }
    }catch(emailError){
        console.error("Error sending verification email:", emailError);
        return {
            success: false,
            message: "Failed to send verification email"
        }
    }
}
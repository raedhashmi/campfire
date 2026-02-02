import bcrypt from 'bcryptjs';
import { Resend } from 'resend'
import { prisma } from '@lib/prisma';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  const { email, username, password } = await req.json();
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, name: username, password: hashedPassword },
    });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: { userId: user.id, expiresAt },
    });

    (await cookies()).set('session_id', session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
      path: '/',
    });

    await resend.emails.send({
      from: 'Campfire <noreply@campfire.lrdevstudio.com>', 
      to: [email],
      subject: 'Welcome to Campfire!',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #f9f9f9; margin: 0; padding: 0; }
              .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; }
              .header { background-color: #c25802; padding: 20px; text-align: center; }
              .header img { width: 48px; height: 48px; border-radius: 10px; }
              .content { padding: 40px 30px; text-align: center; }
              .content h1 { color: #1a202c; font-size: 24px; margin-bottom: 20px; }
              .content p { color: #4a5568; font-size: 16px; line-height: 1.6; }
              .button { display: inline-block; padding: 12px 24px; background-color: #c25802; color: #ffffff !important; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 25px; }
              .footer { background-color: #f7fafc; padding: 20px; text-align: center; font-size: 12px; color: #a0aec0; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <img src="https://campfire.lrdevstudio.com/favicon.ico" alt="Campfire Logo">
              </div>
              <div class="content">
                <h1>Welcome to the Camp, ${username}!</h1>
                <p>We're excited to have you join us. Your account has been successfully created at <strong>campfire.lrdevstudio.com</strong>.</p>
                <p>Ready to start the fire?</p>
                <a href="https://campfire.lrdevstudio.com" class="button">Log In to Your Account</a>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} campfire.lrdevstudio.com
              </div>
            </div>
          </body>
        </html>
      `
    });

    return NextResponse.json({ status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'User creation failed' }, { status: 500 });
  }
}

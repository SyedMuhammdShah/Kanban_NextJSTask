import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/user.model";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: Request) {
  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return NextResponse.json({ error: "JWT_SECRET environment variable missing" }, { status: 500 });
    }

    await connectToDatabase();
    const body = await req.json();

    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      const errorMessage = validation.error.issues[0]?.message || "Invalid email or password";
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const { email, password } = validation.data;
    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Verify hashed password using bcrypt (or direct string fallback for legacy accounts)
    if (user.password) {
      const isBcryptMatch = await bcrypt.compare(password, user.password);
      const isDirectMatch = user.password === password;
      if (!isBcryptMatch && !isDirectMatch) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }

      // Upgrade legacy plain password to bcrypt hash automatically upon successful login
      if (isDirectMatch && !isBcryptMatch) {
        user.password = await bcrypt.hash(password, 10);
        await user.save();
      }
    }

    // Generate signed JWT Token (7-day expiration)
    const token = jwt.sign(
      {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      },
      jwtSecret,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL:
          user.photoURL ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.displayName)}`,
      },
      token,
    });

    response.cookies.set("auth-token", token, {
      httpOnly: false,
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    console.error("Database Auth Login error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

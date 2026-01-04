import { NextResponse } from "next/server"
import { hash } from "bcrypt"
import { db } from "@/lib/db"

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { email, password, name } = body

        if (!email || !password) {
            return NextResponse.json(
                { message: "Missing email or password" },
                { status: 400 }
            )
        }

        // Check if user already exists
        const existingUser = await db.user.findUnique({
            where: { email },
        })

        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 409 }
            )
        }

        // Hash password
        const hashedPassword = await hash(password, 10)

        // Create user
        const newUser = await db.user.create({
            data: {
                email,
                name: name || "New User",
                password: hashedPassword,
                role: "user", // Default role (matches schema default)
                // Add random cool avatar
                image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
            },
        })

        const { password: newUserPassword, ...rest } = newUser

        return NextResponse.json(
            { user: rest, message: "User created successfully" },
            { status: 201 }
        )
    } catch (error: any) {
        console.error("Registration error:", error)
        return NextResponse.json(
            { 
                message: error.message || "Something went wrong",
                error: process.env.NODE_ENV === "development" ? error.stack : undefined
            },
            { status: 500 }
        )
    }
}

import { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import { db } from "@/lib/db"
import { compare } from "bcrypt"

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(db),
    session: {
        strategy: "jwt"
    },
    pages: {
        signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET,
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const existingUser = await db.user.findUnique({
                    where: { email: credentials.email }
                })

                if (!existingUser || !existingUser.password) {
                    return null
                }

                // Verify password using bcrypt
                const passwordMatch = await compare(credentials.password, existingUser.password)

                if (!passwordMatch) {
                    return null
                }

                return {
                    id: existingUser.id,
                    name: existingUser.name,
                    email: existingUser.email,
                    role: existingUser.role
                }
            }
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        })
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            // For OAuth providers, handle account linking
            // This prevents OAuthAccountNotLinked errors by linking OAuth accounts to existing users
            if (account?.provider === "google" && user.email && account.providerAccountId) {
                try {
                    // Check if user already exists
                    const existingUser = await db.user.findUnique({
                        where: { email: user.email },
                        include: { accounts: true }
                    })

                    if (existingUser) {
                        // User exists - check if OAuth account is already linked
                        const existingAccount = existingUser.accounts.find(
                            acc => acc.provider === account.provider && acc.providerAccountId === account.providerAccountId
                        )

                        if (!existingAccount) {
                            // Link OAuth account to existing user
                            // Use upsert to avoid duplicate key errors
                            await db.account.upsert({
                                where: {
                                    provider_providerAccountId: {
                                        provider: account.provider,
                                        providerAccountId: account.providerAccountId
                                    }
                                },
                                update: {
                                    refresh_token: account.refresh_token,
                                    access_token: account.access_token,
                                    expires_at: account.expires_at,
                                    token_type: account.token_type,
                                    scope: account.scope,
                                    id_token: account.id_token,
                                    session_state: account.session_state,
                                },
                                create: {
                                    userId: existingUser.id,
                                    type: account.type || "oauth",
                                    provider: account.provider,
                                    providerAccountId: account.providerAccountId,
                                    refresh_token: account.refresh_token,
                                    access_token: account.access_token,
                                    expires_at: account.expires_at,
                                    token_type: account.token_type,
                                    scope: account.scope,
                                    id_token: account.id_token,
                                    session_state: account.session_state,
                                }
                            })
                        }

                        // Update user info
                        await db.user.update({
                            where: { email: user.email },
                            data: {
                                name: user.name || existingUser.name,
                                image: user.image || existingUser.image,
                                emailVerified: new Date()
                            }
                        })
                    }
                    // If user doesn't exist, let PrismaAdapter handle creation
                } catch (error) {
                    console.error("Error handling OAuth sign in:", error)
                    // If there's an error, still allow sign-in to proceed
                    // PrismaAdapter might handle it, or the error will be caught by NextAuth
                }
            }
            return true
        },
        async jwt({ token, user, account }) {
            // Initial sign in
            if (user) {
                token.role = (user as any).role || "user"
                token.id = user.id
            }
            
            // For OAuth users, always fetch the latest role from database
            if (account?.provider === "google" && token.email) {
                const dbUser = await db.user.findUnique({
                    where: { email: token.email as string },
                    select: { role: true, id: true }
                })
                if (dbUser) {
                    token.role = dbUser.role || "user"
                    token.id = dbUser.id
                }
            }
            
            return token
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id as string
                session.user.role = (token.role as string) || "user"
            }
            return session
        }
    }
}

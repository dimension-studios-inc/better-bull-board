import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { clearLoginAttempts, isLoginBlocked } from "~/lib/auth/login-attempts"
import { createAuthCookie, createToken, verifyAdminCredentials } from "~/lib/auth/server"

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json()
    const { email, password } = loginSchema.parse(body)

    if (await isLoginBlocked(request.headers)) {
      return NextResponse.json(
        { success: false, error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      )
    }

    // Verify credentials
    const isValid = verifyAdminCredentials(email, password)
    if (!isValid) {
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
    }

    await clearLoginAttempts(request.headers)

    // Create token
    const user = { email }
    const token = await createToken(user)

    await createAuthCookie(token)

    return NextResponse.json({
      success: true,
      user,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 })
  }
}

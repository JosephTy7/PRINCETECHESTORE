"use client"

import { useRouter } from "expo-router"
import { useEffect } from "react"

export default function Page() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to the main app entry point
    router.replace("/")
  }, [router])

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1>E-Commerce Zambia</h1>
        <p>Loading...</p>
      </div>
    </div>
  )
}

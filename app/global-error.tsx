"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <html lang="en">
            <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fafaf9", color: "#1c1917" }}>
                <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
                    <div style={{ maxWidth: 420, textAlign: "center" }}>
                        <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "2rem", marginBottom: "1rem" }}>
                            Ole Knitwear is temporarily unavailable
                        </h1>
                        <p style={{ color: "#78716c", lineHeight: 1.6, marginBottom: "2rem" }}>
                            Please try again in a few seconds.
                        </p>
                        <button
                            onClick={reset}
                            style={{ background: "#1c1917", color: "#fff", border: 0, padding: "1rem 2rem", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 700, cursor: "pointer" }}
                        >
                            Try Again
                        </button>
                    </div>
                </main>
            </body>
        </html>
    );
}

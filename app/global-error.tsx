"use client";

import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, splitLocale, type Locale } from "@/lib/i18n/config";

const COPY: Record<Locale, { title: string; text: string; retry: string }> = {
    en: { title: "Ole Knitwear is temporarily unavailable", text: "Please try again in a few seconds.", retry: "Try Again" },
    pl: { title: "Ole Knitwear jest chwilowo niedostępny", text: "Spróbuj ponownie za kilka sekund.", retry: "Spróbuj ponownie" },
    uk: { title: "Ole Knitwear тимчасово недоступний", text: "Спробуйте ще раз за кілька секунд.", retry: "Спробувати ще раз" },
};

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const locale = splitLocale(usePathname() ?? "/").locale ?? DEFAULT_LOCALE;
    const copy = COPY[locale];

    return (
        <html lang={locale}>
            <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fafaf9", color: "#1c1917" }}>
                <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
                    <div style={{ maxWidth: 420, textAlign: "center" }}>
                        <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: "2rem", marginBottom: "1rem" }}>
                            {copy.title}
                        </h1>
                        <p style={{ color: "#78716c", lineHeight: 1.6, marginBottom: "2rem" }}>
                            {copy.text}
                        </p>
                        <button
                            onClick={reset}
                            style={{ background: "#1c1917", color: "#fff", border: 0, padding: "1rem 2rem", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 700, cursor: "pointer" }}
                        >
                            {copy.retry}
                        </button>
                    </div>
                </main>
            </body>
        </html>
    );
}

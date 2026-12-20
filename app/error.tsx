"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return (
        <main className="min-h-screen w-full flex flex-col items-center justify-center bg-stone-50 px-4 pt-32 pb-20 font-sans">
            <div className="max-w-md text-center space-y-6">
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand">Something went wrong</p>
                <h1 className="text-3xl md:text-4xl font-serif text-stone-900">
                    We couldn&apos;t load this <span className="italic">page</span>
                </h1>
                <p className="text-stone-500 font-light leading-relaxed">
                    Our shop is having a moment. Please try again in a few seconds.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                    <button
                        onClick={reset}
                        className="inline-flex items-center justify-center gap-2 bg-stone-900 text-white px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-colors cursor-pointer"
                    >
                        <RotateCcw size={14} />
                        Try Again
                    </button>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center border border-stone-300 text-stone-900 px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-stone-900 transition-colors"
                    >
                        Back Home
                    </Link>
                </div>
            </div>
        </main>
    );
}

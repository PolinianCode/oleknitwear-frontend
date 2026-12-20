"use client";

import Link from "@/lib/i18n/navigation";
import { useI18n } from "@/lib/i18n/client";

export default function NotFound() {
    const { t } = useI18n();
    const n = t.common.notFound;
    return (
        <main className="h-screen w-full flex flex-col items-center justify-center bg-white px-4 font-sans">
            <div className="max-w-md text-center space-y-8">
                <div className="relative">
                    <h1 className="text-[120px] md:text-[160px] font-serif text-stone-100 leading-none">
                        404
                    </h1>
                    <p className="absolute inset-0 flex items-center justify-center text-sm uppercase tracking-[0.3em] text-stone-500 mt-4">
                        {n.eyebrow}
                    </p>
                </div>

                <div className="space-y-4">
                    <h2 className="text-2xl font-serif text-stone-900">
                        {n.title}
                    </h2>
                    <p className="text-stone-500 font-light leading-relaxed">
                        {n.text}
                    </p>
                </div>

                <div className="pt-8">
                    <Link
                        href="/shop"
                        className="inline-block bg-stone-900 text-white px-12 py-4 text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-stone-800 transition-all active:scale-95"
                    >
                        {n.backToShop}
                    </Link>
                </div>

                <div className="pt-4">
                    <Link
                        href="/"
                        className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-900 transition-colors border-b border-stone-200 pb-1"
                    >
                        {n.home}
                    </Link>
                </div>
            </div>
        </main>
    );
}
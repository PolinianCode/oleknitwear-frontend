"use client";

import Link from "@/lib/i18n/navigation";
import { Instagram } from "lucide-react"
import { useI18n } from "@/lib/i18n/client";

export default function Footer() {
    const { t, fill } = useI18n();
    const f = t.common.footer;
    return (
        <footer className="bg-brand pt-16 pb-8 text-white">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">

                    <div className="space-y-6">
                        <Link href="/contact-us" className="text-xs font-bold tracking-[0.2em] uppercase font-sans block font-sans w-fit hover:opacity-70 transition-opacity font-bold">
                            {f.contactUs}
                        </Link>
                        <p className="text-sm leading-loose text-white/80 font-sans max-w-xs">
                            {f.contactText}
                        </p>
                        <div className="space-y-2 text-sm font-sans">
                            <a
                                href="mailto:ole.knitting@gmail.com"
                                className="block hover:translate-x-1 transition-transform border-b border-transparent hover:border-white/40 w-fit"
                            >
                                ole.knitting@gmail.com
                            </a>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h3 className="text-xs font-bold tracking-[0.2em] uppercase font-sans">
                            {f.navigation}
                        </h3>
                        <nav className="flex flex-col gap-4 text-sm font-sans text-white/90">
                            <Link href="/shop" className="hover:opacity-70 transition-opacity">
                                {f.shopAll}
                            </Link>
                            <Link href="/shipping-and-delivery" className="hover:opacity-70 transition-opacity">
                                {t.common.nav.shipping}
                            </Link>
                            <Link href="/care" className="hover:opacity-70 transition-opacity">
                                {t.common.nav.careGuide}
                            </Link>
                        </nav>
                    </div>

                    <div className="space-y-6">
                        <h3 className="text-xs font-bold tracking-[0.2em] uppercase font-sans">
                            {f.legal}
                        </h3>
                        <nav className="flex flex-col gap-4 text-sm font-sans text-white/90">
                            <Link href="/care" className="hover:opacity-70 transition-opacity">
                                {f.terms}
                            </Link>
                            <Link href="/care" className="hover:opacity-70 transition-opacity">
                                {f.privacy}
                            </Link>
                        </nav>
                    </div>
                    <div className="space-y-6">
                        <h3 className="text-xs font-bold tracking-[0.2em] uppercase font-sans">
                            {f.followUs}
                        </h3>
                        <div className="flex gap-6 items-center">
                            <a
                                href="https://instagram.com/ole.knitwear"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:scale-110 transition-transform opacity-90 hover:opacity-100"
                                aria-label="Instagram"
                            >
                                <Instagram size={20} strokeWidth={1.5} />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-white/50 font-sans">
                    <p>{fill(f.rights, { year: new Date().getFullYear() })}</p>
                    <p className="italic font-serif normal-case tracking-normal text-sm text-white/70">
                        {f.madeWithLove}
                    </p>
                    <p className="normal-case tracking-normal text-[10px] text-white/40">
                        {f.madeBy} <a href="https://www.linkedin.com/in/danylo-koval-wro/" target="_blank" rel="noopener noreferrer" className="underline hover:text-white/70 transition-colors">Danylo Koval</a>
                    </p>
                </div>
            </div>
        </footer>
    )
}
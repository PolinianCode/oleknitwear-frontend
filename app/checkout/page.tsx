import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
    title: "Checkout",
    robots: { index: false, follow: false },
};

export default function CheckoutPage() {
    return (
        <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
            <div className="container mx-auto px-4">
                <div className="max-w-2xl mx-auto">
                    <Breadcrumbs className="mb-8" />
                    <div className="text-center py-20 space-y-6">
                        <ShoppingBag size={48} strokeWidth={1} className="mx-auto text-stone-200" />
                        <h1 className="text-3xl md:text-4xl font-serif text-stone-900">
                            Checkout is temporarily <span className="italic text-brand">unavailable</span>
                        </h1>
                        <p className="text-stone-500 text-sm leading-relaxed max-w-md mx-auto">
                            We&apos;re upgrading our payment system. Your bag is saved, so please check back soon, or contact us and we&apos;ll help you place your order.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                            <Link href="/shop" className="px-6 py-3 bg-stone-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all text-center">
                                Continue Shopping
                            </Link>
                            <Link href="/contact-us" className="px-6 py-3 border border-stone-200 text-stone-600 text-[10px] font-bold uppercase tracking-[0.2em] hover:border-stone-900 transition-all text-center">
                                Contact Us
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

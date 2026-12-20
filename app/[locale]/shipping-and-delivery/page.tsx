import Link from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Truck, Clock, Package, MapPin } from "lucide-react";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";

export default async function SizingDeliveryPage({ params }: { params: LocaleParams }) {
    const { t } = await getI18n(params);
    const s = t.info.shipping;

    return (
        <main className="bg-stone-50 min-h-screen py-20 md:py-32">
            <div className="container mx-auto px-4 max-w-3xl">
                <Breadcrumbs className="mb-8 flex items-center justify-center" />

                <header className="text-center mb-20">
                    <span className="text-brand uppercase tracking-[0.3em] text-xs font-sans font-bold mb-4 block">
                        {s.eyebrow}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-8 leading-tight">
                        {s.titleLine1} <br />
                        <span className="italic">{s.titleLine2}</span>
                    </h1>
                    <p className="text-stone-600 font-sans leading-relaxed italic text-lg border-l-2 border-brand/30 pl-6 py-2 max-w-2xl mx-auto text-left">
                        {s.quote}
                    </p>
                </header>

                <div className="space-y-16">

                    <div className="bg-stone-900 text-white p-8 md:p-12 rounded-2xl text-center">
                        <Truck size={32} strokeWidth={1} className="mx-auto mb-4 text-brand" />
                        <h2 className="text-2xl md:text-3xl font-serif italic mb-3">{s.free.title}</h2>
                        <p className="text-white/70 font-sans text-sm max-w-md mx-auto leading-relaxed">
                            {s.free.text}
                        </p>
                    </div>

                    <section className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-6 items-start">
                        <div className="flex items-center justify-center md:justify-start">
                            <Package size={28} strokeWidth={1} className="text-brand" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif text-stone-900 mb-4">{s.inStock.title}</h2>
                            <p className="text-stone-600 font-sans leading-loose mb-4">
                                {s.inStock.before}<strong className="text-stone-900">{s.inStock.strong}</strong>{s.inStock.after}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-brand font-sans font-medium">
                                <Clock size={16} />
                                <span>{s.inStock.note}</span>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-6 items-start">
                        <div className="flex items-center justify-center md:justify-start">
                            <Clock size={28} strokeWidth={1} className="text-brand" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif text-stone-900 mb-4">{s.preOrder.title}</h2>
                            <p className="text-stone-600 font-sans leading-loose mb-4">
                                {s.preOrder.before}<strong className="text-stone-900">{s.preOrder.strong}</strong>{s.preOrder.after}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-brand font-sans font-medium">
                                <Clock size={16} />
                                <span>{s.preOrder.note}</span>
                            </div>
                        </div>
                    </section>

                    <section className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-6 items-start">
                        <div className="flex items-center justify-center md:justify-start">
                            <MapPin size={28} strokeWidth={1} className="text-brand" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-serif text-stone-900 mb-4">{s.poland.title}</h2>
                            <p className="text-stone-600 font-sans leading-loose mb-4">
                                {s.poland.before}<strong className="text-stone-900">{s.poland.strong}</strong>{s.poland.middle}<strong className="text-stone-900">{s.poland.strong2}</strong>{s.poland.after}
                            </p>
                            <div className="flex items-center gap-2 text-sm text-brand font-sans font-medium">
                                <Package size={16} />
                                <span>{s.poland.note}</span>
                            </div>
                        </div>
                    </section>

                    <div className="bg-stone-100 p-8 md:p-12 rounded-2xl border border-stone-200">
                        <h3 className="text-xs uppercase tracking-widest text-brand font-bold mb-8 font-sans">{s.glance.title}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {s.glance.items.map((item) => (
                                <div key={item.title}>
                                    <h4 className="font-serif italic text-xl mb-2 text-stone-900">{item.title}</h4>
                                    <p className="text-stone-600 text-sm font-sans leading-relaxed">
                                        {item.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <footer className="text-center pt-10 pb-20 border-t border-stone-200">
                        <p className="font-serif text-2xl text-stone-800 mb-4 italic">
                            {s.footer.title}
                        </p>
                        <p className="text-stone-500 font-sans text-sm max-w-md mx-auto leading-relaxed mb-6">
                            {s.footer.text}
                        </p>
                        <Link
                            href="/contact-us"
                            className="text-[10px] font-bold uppercase tracking-[0.2em] border-b border-brand text-brand pb-1 hover:opacity-70 transition-opacity"
                        >
                            {s.footer.cta}
                        </Link>
                    </footer>

                </div>
            </div>
        </main>
    );
}

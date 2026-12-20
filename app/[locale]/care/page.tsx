import Link from "@/lib/i18n/navigation";
import Breadcrumbs from '@/components/Breadcrumbs';
import { absoluteUrl, getI18n, type LocaleParams } from "@/lib/i18n/server";

export default async function CareGuide({ params }: { params: LocaleParams }) {
    const { locale, t } = await getI18n(params);
    const care = t.info.care;

    const howToJsonLd = {
        "@context": "https://schema.org",
        "@type": "HowTo",
        "name": care.howTo.name,
        "description": care.howTo.description,
        "inLanguage": locale,
        "url": absoluteUrl(locale, "/care"),
        "step": care.steps.map((step, index) => ({
            "@type": "HowToStep",
            "name": step.title,
            "text": care.howTo.steps[index] ?? step.text,
        })),
    };

    return (
        <main className="bg-stone-50 min-h-screen py-20 md:py-32">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
            />
            <div className="container mx-auto px-4 max-w-3xl">
                <Breadcrumbs className="mb-8 flex items-center justify-center" />

                <header className="text-center mb-20">
                    <span className="text-brand uppercase tracking-[0.3em] text-xs font-sans font-bold mb-4 block">
                        {care.eyebrow}
                    </span>
                    <h1 className="text-4xl md:text-6xl font-serif text-stone-900 mb-8 leading-tight">
                        {care.titleLine1} <br />
                        <span className="italic">{care.titleLine2}</span>
                    </h1>
                    <p className="text-stone-600 font-sans leading-relaxed italic text-lg border-l-2 border-brand/30 pl-6 py-2 max-w-2xl mx-auto text-left">
                        {care.quote}
                    </p>
                </header>

                <div className="space-y-16">

                    {care.steps.map((step, index) => (
                        <section key={step.title} className="grid grid-cols-1 md:grid-cols-[100px_1fr] gap-6 items-start">
                            <span className="text-brand font-serif italic text-4xl opacity-50">{String(index + 1).padStart(2, "0")}</span>
                            <div>
                                <h2 className="text-2xl font-serif text-stone-900 mb-4">{step.title}</h2>
                                <p className="text-stone-600 font-sans leading-loose">
                                    {step.text}
                                </p>
                            </div>
                        </section>
                    ))}

                    <div className="bg-stone-100 p-8 md:p-12 rounded-2xl border border-stone-200">
                        <h3 className="text-xs uppercase tracking-widest text-brand font-bold mb-8 font-sans">{care.rituals.title}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {care.rituals.items.map((item) => (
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
                            {care.footer.title}
                        </p>
                        <p className="text-stone-500 font-sans text-sm max-w-md mx-auto leading-relaxed mb-6">
                            {care.footer.text}
                        </p>
                        <Link
                            href="/shop"
                            className="text-[10px] font-bold uppercase tracking-[0.2em] border-b border-brand text-brand pb-1 hover:opacity-70 transition-opacity"
                        >
                            {care.footer.cta}
                        </Link>
                    </footer>

                </div>
            </div>
        </main>
    );
}

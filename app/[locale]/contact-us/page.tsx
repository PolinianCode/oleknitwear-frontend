import { Mail, Instagram, MessageCircle } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactForm from "./ContactForm";
import { getI18n, type LocaleParams } from "@/lib/i18n/server";

export default async function ContactPage({ params }: { params: LocaleParams }) {
    const { t } = await getI18n(params);
    const c = t.contact;
    return (
        <main className="bg-stone-50 min-h-screen pt-32 pb-20 font-sans">
            <div className="container mx-auto px-4">
                <div className="max-w-5xl mx-auto">
                    <Breadcrumbs className="mb-8" />

                    <h1 className="text-5xl md:text-7xl font-serif text-stone-900 mb-12">
                        {c.titleStart} <span className="italic text-brand">{c.titleEmphasis}</span>
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">

                        <div className="space-y-12">
                            <p className="text-lg text-stone-600 leading-relaxed max-w-md">
                                {c.intro}
                            </p>

                            <div className="space-y-8">
                                <a href="mailto:ole.knitting@gmail.com" target="_blank" rel="noopener noreferrer" className="block">
                                    <div className="flex items-start gap-4 group">
                                        <div className="mt-1 text-stone-400 group-hover:text-brand transition-colors"><Mail size={20} /></div>
                                        <div>
                                            <p className="text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1">{c.emailUs}</p>
                                            <p className="text-stone-900 font-light hover:text-brand transition-colors">ole.knitting@gmail.com</p>
                                        </div>
                                    </div>
                                </a>
                                <a href="https://instagram.com/ole.knitwear" target="_blank" rel="noopener noreferrer" className="block">
                                    <div className="flex items-start gap-4 group">
                                        <div className="mt-1 text-stone-400 group-hover:text-brand transition-colors"><Instagram size={20} /></div>
                                        <div>
                                            <p className="text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1">{c.instagram}</p>
                                            <p className="text-stone-900 font-light hover:text-brand transition-colors">@ole.knitwear</p>
                                        </div>
                                    </div>
                                </a>
                                <a href="https://wa.me/48787392507" target="_blank" rel="noopener noreferrer" className="block">
                                    <div className="flex items-start gap-4 group">
                                        <div className="mt-1 text-stone-400 group-hover:text-brand transition-colors"><MessageCircle size={20} /></div>
                                        <div>
                                            <p className="text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-1">{c.whatsapp}</p>
                                            <p className="text-stone-900 font-light hover:text-brand transition-colors">+48 787 392 507</p>
                                        </div>
                                    </div>
                                </a>
                            </div>

                            <div className="pt-8 border-t border-stone-200">
                                <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400">{c.responseTime}</p>
                                <p className="mt-2 text-sm italic text-stone-600">{c.responseText}</p>
                            </div>
                        </div>

                        <ContactForm />

                    </div>
                </div>
            </div>
        </main>
    );
}

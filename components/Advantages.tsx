import { Fragment } from 'react';
import { Truck, Sparkles, CreditCard } from 'lucide-react';
import type { Messages } from '@/messages/types';

const ICONS = [Truck, Sparkles, CreditCard];

export default function Advantages({ items }: { items: Messages["home"]["advantages"] }) {
    return (
        <section className="bg-stone-50 py-24 border-y border-stone-200/60">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-stone-200">
                    {items.map((item, index) => {
                        const Icon = ICONS[index % ICONS.length];
                        return (
                            <div key={item.title} className="group flex flex-col items-center text-center p-8 transition-colors duration-500 hover:bg-stone-100/50">
                                <Icon className="w-6 h-6 text-brand mb-6" strokeWidth={1} />
                                <h3 className="text-lg font-serif italic text-stone-900 mb-3">
                                    {item.title}
                                </h3>
                                <p className="text-stone-500 text-xs uppercase tracking-[0.15em] leading-relaxed font-sans">
                                    {item.lines.map((line, lineIndex) => (
                                        <Fragment key={lineIndex}>
                                            {lineIndex > 0 && <br />}
                                            {line}
                                        </Fragment>
                                    ))}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

import { useState } from "react";
import { X } from "lucide-react";
import { ApiError } from "@/lib/api";
import { createCategory, updateCategory } from "@/lib/api/categories";
import type { ApiCategory } from "@/lib/api/types";
import { useI18n } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import { LanguageTabs, blankToNull, type Translated } from "./LanguageTabs";

interface CategoryModalProps {
    category?: ApiCategory;
    onClose: () => void;
    onSaved: () => void;
}

export function CategoryModal({ category, onClose, onSaved }: CategoryModalProps) {
    const { t } = useI18n();
    const m = t.admin.categoryModal;
    const isEdit = !!category;
    const [lang, setLang] = useState<Locale>("en");
    const [names, setNames] = useState<Translated<string>>({
        en: category?.name || "",
        pl: category?.name_pl || "",
        uk: category?.name_uk || "",
    });
    const [descriptions, setDescriptions] = useState<Translated<string>>({
        en: category?.description || "",
        pl: category?.description_pl || "",
        uk: category?.description_uk || "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (names.en.trim().length < 2) {
            setLang("en");
            setError(t.admin.errors.nameRequired);
            return;
        }

        setSubmitting(true);

        const payload = {
            name: names.en.trim(),
            description: descriptions.en || undefined,
            name_pl: blankToNull(names.pl),
            name_uk: blankToNull(names.uk),
            description_pl: blankToNull(descriptions.pl),
            description_uk: blankToNull(descriptions.uk),
        };

        try {
            if (isEdit) {
                await updateCategory(category.id, payload);
            } else {
                await createCategory(payload);
            }
            onSaved();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : t.admin.errors.generic);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-0 sm:p-4 overflow-y-auto">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full sm:max-w-md sm:rounded shadow-2xl border border-stone-100 my-0 sm:my-8 min-h-screen sm:min-h-0">

                <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 sm:px-8 py-5 border-b border-stone-100">
                    <h2 className="text-lg font-serif text-stone-900">
                        {isEdit ? m.titleEdit : m.titleNew} <span className="italic text-brand">{m.titleEntity}</span>
                    </h2>
                    <button onClick={onClose} aria-label={t.admin.actions.close} className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded transition-colors hover:cursor-pointer">
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 sm:p-8">
                    <fieldset className="space-y-5 mb-8">
                        <legend className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-900 mb-4 block">{m.info}</legend>

                        <LanguageTabs active={lang} onChange={setLang} missing={(code) => code !== "en" && !names[code].trim()} />

                        {lang !== "en" && (
                            <p className="text-xs text-stone-400 -mt-2">{t.admin.languages.optionalHint}</p>
                        )}

                        <div className="space-y-1">
                            <label htmlFor={`category-name-${lang}`} className="text-[10px] uppercase tracking-widest font-bold text-stone-400">{m.name}</label>
                            <input
                                id={`category-name-${lang}`}
                                lang={lang}
                                required={lang === "en"}
                                minLength={lang === "en" ? 2 : undefined}
                                type="text"
                                value={names[lang]}
                                onChange={(e) => setNames((prev) => ({ ...prev, [lang]: e.target.value }))}
                                className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent"
                                placeholder={lang === "en" ? m.namePlaceholder : names.en || m.namePlaceholder}
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor={`category-description-${lang}`} className="text-[10px] uppercase tracking-widest font-bold text-stone-400">{m.description}</label>
                            <textarea
                                id={`category-description-${lang}`}
                                lang={lang}
                                rows={3}
                                value={descriptions[lang]}
                                onChange={(e) => setDescriptions((prev) => ({ ...prev, [lang]: e.target.value }))}
                                className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900 resize-none bg-transparent"
                                placeholder={lang === "en" ? m.descriptionPlaceholder : descriptions.en || m.descriptionPlaceholder}
                            />
                        </div>
                    </fieldset>

                    {error && (
                        <div className="mb-6 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3.5 border border-stone-200 rounded text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500 hover:bg-stone-50 transition-colors hover:cursor-pointer"
                        >
                            {t.admin.actions.cancel}
                        </button>
                        <button
                            disabled={submitting}
                            type="submit"
                            className="flex-[2] py-3.5 bg-stone-900 text-white rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all disabled:bg-stone-300 hover:cursor-pointer"
                        >
                            {submitting ? t.admin.actions.saving : isEdit ? m.update : m.create}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

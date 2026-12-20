import { useState, useRef } from "react";
import Image from "next/image";
import { Plus, X, Upload, Loader2, ChevronUp, ChevronDown } from "lucide-react";
import { ApiError } from "@/lib/api";
import { createProduct, updateProduct } from "@/lib/api/products";
import { uploadImage, deleteUploadedImage } from "@/lib/api/upload";
import type { ApiProduct, ApiCategory, MetadataEntry } from "@/lib/api/types";
import { metadataToEntries, entriesToMetadata } from "./utils";
import { useI18n } from "@/lib/i18n/client";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import { LanguageTabs, blankToNull, type Translated } from "./LanguageTabs";

type ImageItem = {
    url: string;
    id?: string;
    tempId: string;
};

const ImageGrid = ({
    images,
    onMoveUp,
    onMoveDown,
    onDelete,
}: {
    images: ImageItem[];
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onDelete: (index: number) => void;
}) => {
    const { t, fill } = useI18n();
    const m = t.admin.productModal;
    if (images.length === 0) return null;

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {images.map((image, i) => (
                <div key={image.tempId} className="space-y-2">
                    <div
                        className="relative aspect-[3/4] bg-stone-100 rounded-lg overflow-hidden border-2 transition-all"
                        style={{ borderColor: i === 0 ? 'rgb(120, 113, 108)' : 'rgb(229, 231, 235)' }}
                    >
                        <Image src={image.url} alt={fill(m.imageAlt, { index: i + 1 })} fill className="object-cover" sizes="(max-width: 640px) 50vw, 33vw" />

                        {i === 0 && (
                            <div className="absolute top-2 left-2 bg-stone-900 text-white text-[8px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                                {m.cover}
                            </div>
                        )}

                        <div className="absolute top-2 right-2 bg-white/90 text-stone-900 text-xs font-bold px-2 py-1 rounded">
                            {i + 1}
                        </div>
                    </div>

                    <div className="flex gap-1.5">
                        <button
                            type="button"
                            onClick={() => onMoveUp(i)}
                            disabled={i === 0}
                            className="flex-1 p-3 bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-200 transition-colors active:bg-stone-300"
                            aria-label={m.moveUp}
                        >
                            <ChevronUp size={18} className="text-stone-700 mx-auto" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onMoveDown(i)}
                            disabled={i === images.length - 1}
                            className="flex-1 p-3 bg-stone-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-200 transition-colors active:bg-stone-300"
                            aria-label={m.moveDown}
                        >
                            <ChevronDown size={18} className="text-stone-700 mx-auto" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete(i)}
                            className="flex-1 p-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors active:bg-red-200"
                            aria-label={m.deleteImage}
                        >
                            <X size={18} className="mx-auto" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

interface ProductModalProps {
    product?: ApiProduct;
    categories: ApiCategory[];
    onClose: () => void;
    onSaved: () => void;
}

export function ProductModal({ product, categories, onClose, onSaved }: ProductModalProps) {
    const { t } = useI18n();
    const m = t.admin.productModal;
    const isEdit = !!product;
    const [lang, setLang] = useState<Locale>("en");
    const [names, setNames] = useState<Translated<string>>({
        en: product?.name || "",
        pl: product?.name_pl || "",
        uk: product?.name_uk || "",
    });
    const [descriptions, setDescriptions] = useState<Translated<string>>({
        en: product?.description || "",
        pl: product?.description_pl || "",
        uk: product?.description_uk || "",
    });
    const [priceUah, setPriceUah] = useState(product?.price_uah?.toString() || "");
    const [pricePln, setPricePln] = useState(product?.price_pln?.toString() || "");
    const [priceEur, setPriceEur] = useState(product?.price_eur?.toString() || "");
    const [priceUsd, setPriceUsd] = useState(product?.price_usd?.toString() || "");
    const [isNew, setIsNew] = useState(product?.is_new ?? false);
    const [isSale, setIsSale] = useState(product?.is_sale ?? false);
    const [salePriceUah, setSalePriceUah] = useState(product?.sale_price_uah?.toString() || "");
    const [salePricePln, setSalePricePln] = useState(product?.sale_price_pln?.toString() || "");
    const [salePriceEur, setSalePriceEur] = useState(product?.sale_price_eur?.toString() || "");
    const [salePriceUsd, setSalePriceUsd] = useState(product?.sale_price_usd?.toString() || "");
    const [categoryId, setCategoryId] = useState(product?.category_id?.toString() || (categories[0]?.id || ""));
    const [featured, setFeatured] = useState(product?.featured ?? false);
    const [isInStock, setIsInStock] = useState(product?.is_in_stock ?? true);
    const [isPreOrder, setIsPreOrder] = useState(product?.is_pre_order ?? false);
    const [metaEntries, setMetaEntries] = useState<Translated<MetadataEntry[]>>({
        en: metadataToEntries(product?.metadata),
        pl: metadataToEntries(product?.metadata_pl),
        uk: metadataToEntries(product?.metadata_uk),
    });
    const [images, setImages] = useState<ImageItem[]>(
        product?.product_images?.map((img) => ({
            url: img.url,
            id: img.id,
            tempId: img.id,
        })) || []
    );
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files?.length) return;
        setUploading(true);
        setError("");
        try {
            const urls = await Promise.all(Array.from(files).map((file) => uploadImage(file)));
            setImages((prev) => [...prev, ...urls.map((url) => ({ url, tempId: crypto.randomUUID() }))]);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : t.admin.errors.upload);
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = "";
        }
    };

    const moveImageUp = (index: number) => {
        if (index === 0) return;
        setImages((prev) => {
            const newImages = [...prev];
            [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
            return newImages;
        });
    };

    const moveImageDown = (index: number) => {
        if (index === images.length - 1) return;
        setImages((prev) => {
            const newImages = [...prev];
            [newImages[index + 1], newImages[index]] = [newImages[index], newImages[index + 1]];
            return newImages;
        });
    };

    const deleteImage = async (index: number) => {
        const image = images[index];

        if (!image.id) {
            deleteUploadedImage(image.url).catch(() => undefined);
        }

        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const currentEntries = metaEntries[lang];

    const setCurrentEntries = (update: (entries: MetadataEntry[]) => MetadataEntry[]) => {
        setMetaEntries((prev) => ({ ...prev, [lang]: update(prev[lang]) }));
    };

    const addMetaEntry = () => setCurrentEntries((entries) => [...entries, { key: "", value: "" }]);

    const updateMetaEntry = (index: number, field: "key" | "value", val: string) => {
        setCurrentEntries((entries) => entries.map((e, i) => i === index ? { ...e, [field]: val } : e));
    };

    const removeMetaEntry = (index: number) => {
        setCurrentEntries((entries) => entries.filter((_, i) => i !== index));
    };

    const copyMetaFromEnglish = () => {
        setCurrentEntries(() => metaEntries.en.map((entry) => ({ ...entry })));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (names.en.trim().length < 2) {
            setLang("en");
            setError(t.admin.errors.nameRequired);
            return;
        }

        if (images.length === 0) {
            setError(t.admin.errors.imagesRequired);
            return;
        }

        setSubmitting(true);

        const metadata = entriesToMetadata(metaEntries.en);
        const translations = {
            name_pl: blankToNull(names.pl),
            name_uk: blankToNull(names.uk),
            description_pl: blankToNull(descriptions.pl),
            description_uk: blankToNull(descriptions.uk),
            metadata_pl: entriesToMetadata(metaEntries.pl) ?? null,
            metadata_uk: entriesToMetadata(metaEntries.uk) ?? null,
        };

        try {
            if (isEdit) {
                await updateProduct(product.id, {
                    name: names.en.trim(),
                    description: descriptions.en || undefined,
                    ...translations,
                    price_uah: parseFloat(priceUah) || 0,
                    price_pln: parseFloat(pricePln) || 0,
                    price_eur: parseFloat(priceEur) || 0,
                    price_usd: parseFloat(priceUsd) || 0,
                    is_new: isNew,
                    is_sale: isSale,
                    sale_price_uah: salePriceUah ? parseFloat(salePriceUah) : null,
                    sale_price_pln: salePricePln ? parseFloat(salePricePln) : null,
                    sale_price_eur: salePriceEur ? parseFloat(salePriceEur) : null,
                    sale_price_usd: salePriceUsd ? parseFloat(salePriceUsd) : null,
                    category_id: parseInt(categoryId),
                    featured,
                    is_in_stock: isInStock,
                    is_pre_order: isPreOrder,
                    metadata: metadata || {},
                    images: images.map((img, i) => ({
                        id: img.id,
                        url: img.url,
                        sort_order: i,
                    })),
                });
            } else {
                await createProduct({
                    name: names.en.trim(),
                    description: descriptions.en || undefined,
                    ...translations,
                    price_uah: parseFloat(priceUah) || 0,
                    price_pln: parseFloat(pricePln) || 0,
                    price_eur: parseFloat(priceEur) || 0,
                    price_usd: parseFloat(priceUsd) || 0,
                    is_new: isNew,
                    is_sale: isSale,
                    sale_price_uah: salePriceUah ? parseFloat(salePriceUah) : null,
                    sale_price_pln: salePricePln ? parseFloat(salePricePln) : null,
                    sale_price_eur: salePriceEur ? parseFloat(salePriceEur) : null,
                    sale_price_usd: salePriceUsd ? parseFloat(salePriceUsd) : null,
                    category_id: parseInt(categoryId),
                    featured,
                    is_in_stock: isInStock,
                    is_pre_order: isPreOrder,
                    metadata: metadata || {},
                    images: images.map((img, i) => ({
                        url: img.url,
                        sort_order: i,
                    })),
                });
            }
            onSaved();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : t.admin.errors.generic);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center p-0 sm:p-4 overflow-hidden">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full sm:max-w-xl sm:rounded-lg shadow-2xl border border-stone-100 flex flex-col max-h-screen sm:max-h-[90vh]">

                <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 sm:px-8 py-5 border-b border-stone-100">
                    <h2 className="text-lg font-serif text-stone-900">
                        {isEdit ? m.titleEdit : m.titleNew} <span className="italic text-brand">{m.titleEntity}</span>
                    </h2>
                    <button onClick={onClose} aria-label={t.admin.actions.close} className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded transition-colors hover:cursor-pointer">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <form onSubmit={handleSubmit} className="p-6 sm:p-8">

                        <fieldset className="space-y-5 mb-8">
                            <legend className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-900 mb-4 block">{m.basicInfo}</legend>

                            <LanguageTabs active={lang} onChange={setLang} missing={(code) => code !== "en" && !names[code].trim()} />

                            {lang !== "en" && (
                                <p className="text-xs text-stone-400 -mt-2">{t.admin.languages.optionalHint}</p>
                            )}

                            <div className="space-y-1">
                                <label htmlFor={`product-name-${lang}`} className="text-[10px] uppercase tracking-widest font-bold text-stone-400">{m.name}</label>
                                <input
                                    id={`product-name-${lang}`}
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
                                <label htmlFor={`product-description-${lang}`} className="text-[10px] uppercase tracking-widest font-bold text-stone-400">{m.description}</label>
                                <textarea
                                    id={`product-description-${lang}`}
                                    lang={lang}
                                    rows={2}
                                    value={descriptions[lang]}
                                    onChange={(e) => setDescriptions((prev) => ({ ...prev, [lang]: e.target.value }))}
                                    className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900 resize-none bg-transparent"
                                    placeholder={lang === "en" ? m.descriptionPlaceholder : descriptions.en || m.descriptionPlaceholder}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 block mb-1">{m.basePrices}</label>
                                <div className="grid grid-cols-4 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">UAH</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={priceUah}
                                            onChange={(e) => setPriceUah(e.target.value)}
                                            className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">PLN</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={pricePln}
                                            onChange={(e) => setPricePln(e.target.value)}
                                            className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">EUR</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={priceEur}
                                            onChange={(e) => setPriceEur(e.target.value)}
                                            className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">USD</label>
                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={priceUsd}
                                            onChange={(e) => setPriceUsd(e.target.value)}
                                            className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">{m.category}</label>
                                <select
                                    required
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="w-full border-b border-stone-200 py-3 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFeatured(!featured)}
                                        className={`relative w-10 h-5 rounded-full transition-colors hover:cursor-pointer ${featured ? "bg-brand" : "bg-stone-200"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${featured ? "translate-x-5" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                                        {m.featuredToggle}
                                    </label>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsNew(!isNew)}
                                        className={`relative w-10 h-5 rounded-full transition-colors hover:cursor-pointer ${isNew ? "bg-brand" : "bg-stone-200"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isNew ? "translate-x-5" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                                        {m.newToggle}
                                    </label>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsSale(!isSale)}
                                        className={`relative w-10 h-5 rounded-full transition-colors hover:cursor-pointer ${isSale ? "bg-brand" : "bg-stone-200"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isSale ? "translate-x-5" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                                        {m.saleToggle}
                                    </label>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newVal = !isInStock;
                                            setIsInStock(newVal);
                                            if (newVal) setIsPreOrder(false);
                                        }}
                                        className={`relative w-10 h-5 rounded-full transition-colors hover:cursor-pointer ${isInStock ? "bg-brand" : "bg-stone-200"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isInStock ? "translate-x-5" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                                        {m.inStockToggle}
                                    </label>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newVal = !isPreOrder;
                                            setIsPreOrder(newVal);
                                            if (newVal) setIsInStock(false);
                                        }}
                                        className={`relative w-10 h-5 rounded-full transition-colors hover:cursor-pointer ${isPreOrder ? "bg-brand" : "bg-stone-200"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isPreOrder ? "translate-x-5" : "translate-x-0"
                                                }`}
                                        />
                                    </button>
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">
                                        {m.preOrderToggle}
                                    </label>
                                </div>
                            </div>

                            {isSale && (
                                <div className="space-y-2 mt-4 pt-4 border-t border-stone-100">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400 block mb-1">{m.salePrices}</label>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">UAH</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={salePriceUah}
                                                onChange={(e) => setSalePriceUah(e.target.value)}
                                                className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">PLN</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={salePricePln}
                                                onChange={(e) => setSalePricePln(e.target.value)}
                                                className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">EUR</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={salePriceEur}
                                                onChange={(e) => setSalePriceEur(e.target.value)}
                                                className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                                placeholder="0.00"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-400">USD</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={salePriceUsd}
                                                onChange={(e) => setSalePriceUsd(e.target.value)}
                                                className="w-full border-b border-stone-200 py-2 focus:border-brand outline-none transition-colors font-light text-stone-900 bg-transparent text-sm"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </fieldset>



                        <fieldset className="mb-8">
                            <div className="flex items-center justify-between mb-4">
                                <legend className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-900">
                                    {m.metadata} <span className="text-stone-400">· {LOCALE_LABELS[lang].short}</span>
                                </legend>
                                <button
                                    type="button"
                                    onClick={addMetaEntry}
                                    className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-brand hover:text-brand/70 transition-colors hover:cursor-pointer"
                                >
                                    <Plus size={12} /> {m.addField}
                                </button>
                            </div>

                            {currentEntries.length === 0 ? (
                                <div className="py-6 text-center border border-dashed border-stone-200 rounded">
                                    <p className="text-xs text-stone-400 mb-2">{m.noFields}</p>
                                    <div className="flex flex-col items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={addMetaEntry}
                                            className="text-[10px] font-bold uppercase tracking-widest text-brand hover:underline hover:cursor-pointer"
                                        >
                                            {m.addFirstField}
                                        </button>
                                        {lang !== "en" && metaEntries.en.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={copyMetaFromEnglish}
                                                className="text-[10px] font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 hover:underline hover:cursor-pointer"
                                            >
                                                {t.admin.languages.copyFromEnglish}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {currentEntries.map((entry, i) => (
                                        <div key={i} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={entry.key}
                                                onChange={(e) => updateMetaEntry(i, "key", e.target.value)}
                                                lang={lang}
                                                aria-label={m.keyPlaceholder}
                                                placeholder={m.keyPlaceholder}
                                                className="flex-1 border border-stone-200 rounded px-3 py-2 text-sm font-light text-stone-900 focus:border-brand outline-none transition-colors bg-transparent"
                                            />
                                            <input
                                                type="text"
                                                value={entry.value}
                                                onChange={(e) => updateMetaEntry(i, "value", e.target.value)}
                                                lang={lang}
                                                aria-label={m.valuePlaceholder}
                                                placeholder={m.valuePlaceholder}
                                                className="flex-1 border border-stone-200 rounded px-3 py-2 text-sm font-light text-stone-900 focus:border-brand outline-none transition-colors bg-transparent"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeMetaEntry(i)}
                                                aria-label={m.removeField}
                                                className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors hover:cursor-pointer flex-shrink-0"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </fieldset>

                        <fieldset className="mb-8">
                            <div className="flex items-center justify-between mb-4">
                                <legend className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-900">
                                    {m.images} {images.length > 0 && `(${images.length})`}
                                </legend>
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp,image/avif"
                                    multiple
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    disabled={uploading}
                                    onClick={() => fileRef.current?.click()}
                                    className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-brand hover:text-brand/70 transition-colors disabled:opacity-50"
                                >
                                    {uploading ? (
                                        <><Loader2 size={14} className="animate-spin" /> {m.uploading}</>
                                    ) : (
                                        <><Upload size={14} /> {m.addPhotos}</>
                                    )}
                                </button>
                            </div>

                            {images.length === 0 ? (
                                <div className="py-12 text-center border-2 border-dashed border-stone-200 rounded-lg bg-stone-50">
                                    <Upload size={32} className="mx-auto text-stone-300 mb-3" />
                                    <p className="text-sm text-stone-400 mb-4">{m.noImages}</p>
                                    <button
                                        type="button"
                                        disabled={uploading}
                                        onClick={() => fileRef.current?.click()}
                                        className="text-[10px] font-bold uppercase tracking-widest text-brand hover:underline"
                                    >
                                        {m.uploadFirst}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <ImageGrid
                                        images={images}
                                        onMoveUp={moveImageUp}
                                        onMoveDown={moveImageDown}
                                        onDelete={deleteImage}
                                    />
                                </>
                            )}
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
                                disabled={submitting || uploading}
                                type="submit"
                                className="flex-[2] py-3.5 bg-stone-900 text-white rounded text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-brand transition-all disabled:bg-stone-300 hover:cursor-pointer"
                            >
                                {submitting ? t.admin.actions.saving : isEdit ? m.update : m.create}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

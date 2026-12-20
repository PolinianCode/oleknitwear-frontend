import { useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api";
import { deleteCategory } from "@/lib/api/categories";
import type { ApiCategory } from "@/lib/api/types";

interface DeleteCategoryModalProps {
    category: ApiCategory;
    onClose: () => void;
    onDeleted: () => void;
}

export function DeleteCategoryModal({ category, onClose, onDeleted }: DeleteCategoryModalProps) {
    const { t } = useI18n();
    const d = t.admin.deleteCategory;
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    const handleDelete = async () => {
        setDeleting(true);
        setError("");
        try {
            await deleteCategory(category.id);
            onDeleted();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : t.admin.errors.deleteCategory);
            setDeleting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-sm rounded shadow-2xl border border-stone-100 p-8 text-center">
                <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Trash2 size={22} className="text-red-500" />
                </div>
                <h3 className="text-lg font-serif text-stone-900 mb-2">{d.title}</h3>
                <p className="text-sm text-stone-500 mb-1">{d.confirm}</p>
                <p className="text-sm font-bold text-stone-900 mb-4">&ldquo;{category.name}&rdquo;?</p>
                <p className="text-xs text-stone-400 mb-6">{d.warning}</p>

                {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 border border-stone-200 rounded text-[10px] font-bold uppercase tracking-[0.15em] text-stone-500 hover:bg-stone-50 transition-colors hover:cursor-pointer"
                    >
                        {t.admin.actions.cancel}
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className="flex-1 py-3 bg-red-600 text-white rounded text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-red-700 transition-colors disabled:bg-stone-300 hover:cursor-pointer"
                    >
                        {deleting ? t.admin.actions.deleting : t.admin.actions.delete}
                    </button>
                </div>
            </div>
        </div>
    );
}

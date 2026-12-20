"use client";

import { useI18n } from "@/lib/i18n/client";

export default function FreeDelivery() {
    const { t } = useI18n();
    return (
        <div className="bg-brand w-full py-2">
            <p className="text-white text-center text-sm font-normal tracking-wide font-sans">
                {t.common.freeDelivery}
            </p>
        </div>
    )
}

import type { Messages } from "@/messages/types";
import { I18nProvider } from "./client";
import type { Locale } from "./config";
import { getMessages } from "./messages";

type Namespace = keyof Messages;

export function MessagesScope({
    locale,
    namespaces,
    children,
}: {
    locale: Locale;
    namespaces: Namespace[];
    children: React.ReactNode;
}) {
    const all = getMessages(locale);
    const messages = Object.fromEntries(namespaces.map((ns) => [ns, all[ns]])) as Partial<Messages>;
    return (
        <I18nProvider locale={locale} messages={messages}>
            {children}
        </I18nProvider>
    );
}

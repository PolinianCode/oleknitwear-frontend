import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://ole-knitwear.com';

    const privatePaths = [
        '/admin/',
        '/profile/',
        '/login/',
        '/register/',
        '/checkout/',
        '/forgot-password/',
        '/reset-password/',
        '/verify-email/',
    ];

    const privateRoutes = [
        '/api/',
        ...LOCALES.flatMap((locale) => privatePaths.map((path) => `/${locale}${path}`)),
    ];

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: privateRoutes,
            },
            {
                userAgent: 'GPTBot',
                allow: '/',
                disallow: privateRoutes,
            },
            {
                userAgent: 'ClaudeBot',
                allow: '/',
                disallow: privateRoutes,
            },
            {
                userAgent: 'PerplexityBot',
                allow: '/',
                disallow: privateRoutes,
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}

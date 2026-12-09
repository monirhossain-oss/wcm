// Boost Terms public পেজের ছোট helper।

const NBSP = ' ';

// বাক্য তিন অংশে আসে: before + highlight + after। French publish এর সময় অংশগুলো trim হয়,
// তাই render করার সময় দরকার মতো space বসানো হয়।
export const spaceRich = (rich, locale = 'en') => {
    const before = (rich?.before || '').trim();
    const highlight = (rich?.highlight || '').trim();
    const after = (rich?.after || '').trim();

    // l’ , d’ বা « এর পরে space বসবে না
    const glueBefore = !before || !highlight || /[’'(«]$/.test(before);

    let afterSpace = ' ';
    if (!after || !(before || highlight) || /^[,.…)\]]/.test(after)) afterSpace = '';
    // French এ ? ! : ; » এর আগে non-breaking space লাগে, English এ কোনো space না
    else if (/^[?!:;»]/.test(after)) afterSpace = locale === 'fr' ? NBSP : '';

    return {
        before: glueBefore ? before : `${before} `,
        highlight,
        after: `${afterSpace}${after}`,
    };
};

// en: €9      fr: 9 €
export const formatPrice = (value, locale = 'en') => new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
}).format(value);

// en: 22 April 2026      fr: 22 avril 2026
export const formatDate = (value, locale = 'en') => {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
};
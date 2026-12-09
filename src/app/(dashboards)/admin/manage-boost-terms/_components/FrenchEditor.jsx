"use client";

import React, { useState } from "react";
import { FiAlertTriangle, FiChevronDown, FiSave } from "react-icons/fi";
import { spaceRich } from "@/lib/boostTermsFormat";

// public পেজের ক্রম অনুযায়ী section। page.js এখান থেকেই import করে।
export const SECTIONS = [
    { key: "hero", title: "Hero", hint: "What is a Boosted Listing" },
    { key: "boostPromotion", title: "How Boost promotion works", hint: "Steps, quote" },
    { key: "boostListing", title: "Why use Boosted Listings", hint: "Benefits and common uses" },
    { key: "creatorBoost", title: "When creators should use Boost", hint: "Situations list" },
    { key: "boostVsPpc", title: "How Boost differs from PPC", hint: "Two column comparison" },
    { key: "boostMandatory", title: "Is Boost mandatory", hint: "Answer: optional" },
    { key: "promotionBudget", title: "Can creators control the budget", hint: "Answer: yes" },
    { key: "payPerClick", title: "What is PPC promotion", hint: "Definition and placement areas" },
    { key: "ppcPromotion", title: "How PPC promotion works", hint: "Steps, quote" },
    { key: "listingPpc", title: "Boosted Listings vs PPC", hint: "Second comparison" },
    { key: "creatorsPpc", title: "Which one should creators use", hint: "Strategy guide" },
    { key: "pricing", title: "Pricing table text", hint: "Labels and plan names (prices are edited in English)" },
];

// ফরাসি টাইপোগ্রাফি: ? ! : ; » এর আগে এবং « এর পরে non-breaking space (লাইন ভেঙে আলাদা হওয়া আটকায়)
const NBSP = " ";
export const frenchTypography = (value) => {
    if (typeof value === "string") {
        return value.replace(/ ([?!:;»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
    }
    if (Array.isArray(value)) return value.map(frenchTypography);
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, frenchTypography(item)]));
    }
    return value;
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const LABELS = {
    line1: "Heading: line 1",
    accent: "Heading: highlighted line",
    before: "Text before highlight",
    highlight: "Highlighted text",
    after: "Text after highlight",
};

const humanize = (key) =>
    typeof key === "number"
        ? `Item ${key + 1}`
        : LABELS[key] || String(key).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const sameKeys = (value, keys) => {
    const own = Object.keys(value || {});
    return own.length === keys.length && keys.every((key) => key in value);
};
const isObject = (value) => value && typeof value === "object" && !Array.isArray(value);
const isRich = (value) => isObject(value) && sameKeys(value, ["before", "highlight", "after"]);
const isTitle = (value) => isObject(value) && sameKeys(value, ["line1", "accent"]);
const filled = (value) => typeof value === "string" && value.trim() !== "";

// বাক্যের কোনো অংশ French এ দেওয়া হয়েছে কিন্তু বাকিগুলো ফাঁকা: backend এ এটা reject হয়
const findIncomplete = (source, translated, path = []) => {
    if (Array.isArray(source)) return source.flatMap((item, index) => findIncomplete(item, translated?.[index], [...path, index]));
    if (!isObject(source)) return [];
    const group = isRich(source) ? ["before", "highlight", "after"] : isTitle(source) ? ["line1", "accent"] : null;
    if (group) {
        const required = group.filter((key) => filled(source[key]));
        const done = required.filter((key) => filled(translated?.[key]));
        return done.length > 0 && done.length < required.length ? [path.map(String).join(" / ")] : [];
    }
    return Object.entries(source).flatMap(([key, item]) => findIncomplete(item, translated?.[key], [...path, key]));
};

// English আছে কিন্তু French ফাঁকা, এমন field গুলো (public পেজে এগুলোতে English দেখাবে)
const countBlank = (source, translated) => {
    if (typeof source === "string") return source.trim() && !filled(translated) ? 1 : 0;
    if (Array.isArray(source)) return source.reduce((sum, item, index) => sum + countBlank(item, translated?.[index]), 0);
    if (isObject(source)) return Object.entries(source).reduce((sum, [key, item]) => sum + countBlank(item, translated?.[key]), 0);
    return 0;
};

const inputClass =
    "w-full rounded-lg border border-gray-700 bg-black px-3 py-2 text-white outline-none focus:border-orange-500";

// ─────────────────────────────────────────────────────────────
// Fields
// ─────────────────────────────────────────────────────────────
const LeafField = ({ label, source, value, onChange }) => {
    const multiline = source.length > 80;
    const Field = multiline ? "textarea" : "input";
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>
            <p className="whitespace-pre-wrap text-xs text-gray-500">English: {source || "(empty)"}</p>
            <Field
                rows={multiline ? 3 : undefined}
                value={value || ""}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Leave blank to use English"
                className={inputClass}
            />
        </div>
    );
};

const GroupField = ({ label, source, value, path, parts, onChange, preview }) => {
    const incomplete = findIncomplete(source, value).length > 0;
    return (
        <div className={`space-y-3 rounded-xl border bg-[#111] p-4 ${incomplete ? "border-red-700/70" : "border-gray-800"}`}>
            <p className="text-sm font-bold text-orange-400">{label}</p>
            <p className="text-[11px] text-gray-500">
                Fill all parts of this sentence, or leave all of them blank to use English. Mixed sentences are rejected.
            </p>
            {incomplete && (
                <p className="flex items-center gap-2 text-xs font-semibold text-red-400">
                    <FiAlertTriangle /> Some parts are filled and some are blank.
                </p>
            )}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-sm leading-relaxed text-zinc-300">
                {preview(value)}
            </div>
            <div className={`grid gap-3 ${parts.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                {parts.map((part) =>
                    // English এ ফাঁকা অংশের (যেমন closing.before) French input লাগে না
                    filled(source[part]) ? (
                        <LeafField
                            key={part}
                            label={humanize(part)}
                            source={source[part]}
                            value={value?.[part]}
                            onChange={(next) => onChange([...path, part], next)}
                        />
                    ) : null
                )}
            </div>
        </div>
    );
};

const richPreview = (value) => {
    const text = spaceRich(value || { before: "", highlight: "", after: "" }, "fr");
    return (
        <>
            {text.before}
            <span className="font-bold text-[#F57C00]">{text.highlight}</span>
            {text.after}
        </>
    );
};

const titlePreview = (value) => (
    <span className="text-lg font-black text-white">
        {value?.line1}
        <br />
        <span className="text-[#F57C00]">{value?.accent}</span>
    </span>
);

const Node = ({ source, value, path, onChange }) => {
    const key = path[path.length - 1];
    const label = humanize(key);

    if (typeof source === "string") {
        if (!source.trim()) return null;
        return <LeafField label={label} source={source} value={value} onChange={(next) => onChange(path, next)} />;
    }
    if (isRich(source)) {
        return <GroupField label={label} source={source} value={value} path={path} parts={["before", "highlight", "after"]} onChange={onChange} preview={richPreview} />;
    }
    if (isTitle(source)) {
        return <GroupField label={label} source={source} value={value} path={path} parts={["line1", "accent"]} onChange={onChange} preview={titlePreview} />;
    }
    if (Array.isArray(source)) {
        return (
            <div className="space-y-3 rounded-xl border border-gray-800 bg-[#111] p-4">
                <p className="text-sm font-bold text-orange-400">{label}</p>
                {source.map((item, index) => (
                    <Node key={index} source={item} value={value?.[index]} path={[...path, index]} onChange={onChange} />
                ))}
            </div>
        );
    }
    if (isObject(source)) {
        return (
            <div className="space-y-4 rounded-xl border border-gray-800 bg-[#0d0d0d] p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-gray-500">{label}</p>
                {Object.entries(source).map(([childKey, child]) => (
                    <Node key={childKey} source={child} value={value?.[childKey]} path={[...path, childKey]} onChange={onChange} />
                ))}
            </div>
        );
    }
    return null;
};

// ─────────────────────────────────────────────────────────────
// Section card
// ─────────────────────────────────────────────────────────────
const FrenchSection = ({ number, title, hint, source, translated, onChange, sectionKey }) => {
    const [open, setOpen] = useState(false);
    const blank = countBlank(source, translated);
    const incomplete = findIncomplete(source, translated).length;

    return (
        <section className={`overflow-hidden rounded-2xl border bg-[#0f0f0f] ${incomplete ? "border-red-700/60" : "border-gray-800"}`}>
            <button type="button" onClick={() => setOpen((value) => !value)} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.02]">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-sm font-bold text-[#F57C00]">
                    {number}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold text-white">{title}</span>
                    <span className="block truncate text-xs text-gray-500">{hint}</span>
                </span>
                {incomplete > 0 && (
                    <span className="rounded-full bg-red-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-400">
                        {incomplete} incomplete
                    </span>
                )}
                {blank > 0 ? (
                    <span className="rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {blank} blank
                    </span>
                ) : (
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-green-400">
                        Complete
                    </span>
                )}
                <FiChevronDown className={`flex-shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="space-y-4 border-t border-gray-800 p-5">
                    {Object.entries(source).map(([key, child]) => (
                        <Node key={key} source={child} value={translated?.[key]} path={[sectionKey, key]} onChange={onChange} />
                    ))}
                </div>
            )}
        </section>
    );
};

// ─────────────────────────────────────────────────────────────
// props:
//   editor     : GET /translation/fr এর data (sourceContent, translatedContent, versionNumber, translationStatus)
//   onChange   : (path, value) => void   (path এর শুরু section key দিয়ে)
//   onPublish  : () => void
//   publishing : boolean
// ─────────────────────────────────────────────────────────────
const STATUS_TEXT = {
    missing: "Not published yet",
    admin_reviewed: "Published, admin reviewed",
};

const FrenchEditor = ({ editor, onChange, onPublish, publishing }) => {
    const source = editor.sourceContent || {};
    const translated = editor.translatedContent || {};
    const incomplete = findIncomplete(source, translated);
    const blank = countBlank(source, translated);

    return (
        <div className="space-y-5">
            <div className="rounded-xl border border-orange-900/50 bg-orange-950/20 p-4 text-sm leading-relaxed text-gray-300">
                Only text is editable here. A blank French field shows the English text on the public page.
                Prices and durations are shared by both languages and are edited in the English tab.
                The number of list items follows the English page.
            </div>

            <div className="space-y-4">
                {SECTIONS.filter(({ key }) => source[key]).map((section, index) => (
                    <FrenchSection
                        key={section.key}
                        number={index + 1}
                        title={section.title}
                        hint={section.hint}
                        sectionKey={section.key}
                        source={source[section.key]}
                        translated={translated[section.key]}
                        onChange={onChange}
                    />
                ))}
            </div>

            <div className="sticky bottom-6 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-800 bg-[#0a0a0a]/95 px-5 py-4 shadow-2xl backdrop-blur">
                <div className="text-sm">
                    <p className="font-semibold text-white">
                        {STATUS_TEXT[editor.translationStatus] || editor.translationStatus}
                        <span className="ml-2 text-xs font-normal text-gray-500">version {editor.versionNumber}</span>
                    </p>
                    <p className={`text-xs ${incomplete.length ? "text-red-400" : "text-gray-500"}`}>
                        {incomplete.length
                            ? `Fix ${incomplete.length} incomplete sentence${incomplete.length > 1 ? "s" : ""} before publishing.`
                            : `${blank} field${blank === 1 ? "" : "s"} blank (English will show there).`}
                    </p>
                </div>
                <button
                    type="button"
                    disabled={publishing || incomplete.length > 0}
                    onClick={onPublish}
                    className="flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-bold text-white shadow-xl hover:bg-orange-500 disabled:opacity-50"
                >
                    <FiSave /> {publishing ? "Publishing..." : "Publish French"}
                </button>
            </div>
        </div>
    );
};

export default FrenchEditor;
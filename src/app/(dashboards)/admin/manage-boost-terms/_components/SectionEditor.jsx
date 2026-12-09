"use client";

import React, { useEffect, useState } from "react";
import { FiChevronDown, FiRotateCcw, FiSave } from "react-icons/fi";
import { spaceRich } from "@/lib/boostTermsFormat";

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const LABELS = {
    line1: "Heading: line 1",
    accent: "Heading: highlighted line (orange)",
    before: "Text before highlight",
    highlight: "Highlighted text (orange / bold)",
    after: "Text after highlight",
    priceEur: "Price (EUR)",
    durationDays: "Duration (days)",
};

const NUMBER_KEYS = new Set(["priceEur", "durationDays"]);

const humanize = (key) =>
    LABELS[key] || String(key).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

const sameKeys = (value, keys) => {
    const own = Object.keys(value || {});
    return own.length === keys.length && keys.every((key) => key in value);
};

const isRich = (value) => value && typeof value === "object" && !Array.isArray(value) && sameKeys(value, ["before", "highlight", "after"]);
const isTitle = (value) => value && typeof value === "object" && !Array.isArray(value) && sameKeys(value, ["line1", "accent"]);

const setIn = (value, path, next) => {
    const copy = structuredClone(value);
    let current = copy;
    path.slice(0, -1).forEach((part) => { current = current[part]; });
    current[path[path.length - 1]] = next;
    return copy;
};

const inputClass =
    "w-full rounded-lg border border-gray-700 bg-black px-3 py-2 text-white outline-none focus:border-orange-500";

// ─────────────────────────────────────────────────────────────
// Fields
// ─────────────────────────────────────────────────────────────
const TextField = ({ label, value, onChange, keepSpaces = false }) => {
    const multiline = value.length > 80;
    const Field = multiline ? "textarea" : "input";
    return (
        <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>
            <Field
                rows={multiline ? 3 : undefined}
                value={value}
                spellCheck={!keepSpaces}
                onChange={(event) => onChange(event.target.value)}
                className={inputClass}
            />
        </div>
    );
};

const NumberField = ({ label, value, onChange, step }) => (
    <div className="space-y-1.5">
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>
        <input
            type="number"
            min={0}
            step={step}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={inputClass}
        />
    </div>
);

// before + highlight + after: তিন অংশ একসাথে, নিচে বাক্যের preview
const RichGroup = ({ label, value, path, onChange }) => {
    const preview = spaceRich(value, "en");
    return (
        <div className="space-y-3 rounded-xl border border-gray-800 bg-[#111] p-4">
            <p className="text-sm font-bold text-orange-400">{label}</p>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-sm leading-relaxed text-zinc-300">
                {preview.before}
                <span className="font-bold text-[#F57C00]">{preview.highlight}</span>
                {preview.after}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
                {["before", "highlight", "after"].map((part) => (
                    <TextField
                        key={part}
                        label={humanize(part)}
                        value={value[part]}
                        keepSpaces
                        onChange={(next) => onChange([...path, part], next)}
                    />
                ))}
            </div>
        </div>
    );
};

const TitleGroup = ({ label, value, path, onChange }) => (
    <div className="space-y-3 rounded-xl border border-gray-800 bg-[#111] p-4">
        <p className="text-sm font-bold text-orange-400">{label}</p>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-xl font-black leading-tight text-white">
            {value.line1}
            <br />
            <span className="text-[#F57C00]">{value.accent}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
            {["line1", "accent"].map((part) => (
                <TextField key={part} label={humanize(part)} value={value[part]} onChange={(next) => onChange([...path, part], next)} />
            ))}
        </div>
    </div>
);

// আইটেমের সংখ্যা স্থির: যোগ বা বাদ দেওয়ার বাটন নেই (French এর ক্রম ঠিক রাখতে)
const ListGroup = ({ label, value, path, onChange }) => (
    <div className="space-y-3 rounded-xl border border-gray-800 bg-[#111] p-4">
        <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold text-orange-400">{label}</p>
            <span className="text-[11px] text-gray-500">{value.length} items (fixed)</span>
        </div>
        {value.map((item, index) => (
            <TextField
                key={index}
                label={`Item ${index + 1}`}
                value={item}
                onChange={(next) => onChange([...path, index], next)}
            />
        ))}
    </div>
);

const Node = ({ value, path, onChange }) => {
    const key = path[path.length - 1];
    const label = humanize(key);

    // সংখ্যার field key দিয়ে চেনা হয়, কারণ টাইপ করার সময় মান text হয়ে যায় আর তখন input বদলে গেলে focus হারাত
    if (NUMBER_KEYS.has(key)) {
        return <NumberField label={label} value={value} step={key === "priceEur" ? 0.01 : 1} onChange={(next) => onChange(path, next)} />;
    }
    if (typeof value === "string") return <TextField label={label} value={value} onChange={(next) => onChange(path, next)} />;
    if (Array.isArray(value)) return <ListGroup label={label} value={value} path={path} onChange={onChange} />;
    if (isRich(value)) return <RichGroup label={label} value={value} path={path} onChange={onChange} />;
    if (isTitle(value)) return <TitleGroup label={label} value={value} path={path} onChange={onChange} />;
    if (value && typeof value === "object") {
        return (
            <div className="space-y-4 rounded-xl border border-gray-800 bg-[#0d0d0d] p-4">
                <p className="text-sm font-bold uppercase tracking-widest text-gray-500">{label}</p>
                <div className="space-y-4">
                    {Object.entries(value).map(([childKey, child]) => (
                        <Node key={childKey} value={child} path={[...path, childKey]} onChange={onChange} />
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

// ─────────────────────────────────────────────────────────────
// Section card
// props:
//   sectionKey : backend এর key (hero, boostPromotion, ..., businessValues)
//   number     : public পেজের ক্রম
//   title      : card এর নাম
//   hint       : ছোট বর্ণনা (optional)
//   data       : database এর বর্তমান মান
//   onSave     : async (sectionKey, value) => true | false
// ─────────────────────────────────────────────────────────────
const SectionEditor = ({ sectionKey, number, title, hint, data, onSave }) => {
    const serialized = JSON.stringify(data ?? null);
    const [draft, setDraft] = useState(data);
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);

    // শুধু database এর মান সত্যিই বদলালে draft রিসেট হবে; অন্য section save করলে এই section এর অসংরক্ষিত লেখা হারাবে না
    useEffect(() => {
        setDraft(JSON.parse(serialized));
    }, [serialized]);

    if (!data || !draft) return null;

    const dirty = JSON.stringify(draft) !== serialized;

    const handleChange = (path, next) => setDraft((current) => setIn(current, path, next));

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSave(sectionKey, draft);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className={`overflow-hidden rounded-2xl border bg-[#0f0f0f] transition-colors ${dirty ? "border-orange-600/60" : "border-gray-800"}`}>
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-white/[0.02]"
            >
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/30 bg-orange-500/10 text-sm font-bold text-[#F57C00]">
                    {number}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold text-white">{title}</span>
                    {hint && <span className="block truncate text-xs text-gray-500">{hint}</span>}
                </span>
                {dirty && (
                    <span className="rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-400">
                        Unsaved
                    </span>
                )}
                <FiChevronDown className={`flex-shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
                <div className="space-y-5 border-t border-gray-800 p-5">
                    {Object.entries(draft).map(([key, value]) => (
                        <Node key={key} value={value} path={[key]} onChange={handleChange} />
                    ))}

                    <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            disabled={!dirty || saving}
                            onClick={() => setDraft(JSON.parse(serialized))}
                            className="flex items-center gap-2 rounded-xl border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 disabled:opacity-40"
                        >
                            <FiRotateCcw /> Discard
                        </button>
                        <button
                            type="button"
                            disabled={!dirty || saving}
                            onClick={handleSave}
                            className="flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2 text-sm font-bold text-white shadow-lg hover:bg-orange-500 disabled:opacity-40"
                        >
                            <FiSave /> {saving ? "Saving..." : "Save section"}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
};

export default SectionEditor;
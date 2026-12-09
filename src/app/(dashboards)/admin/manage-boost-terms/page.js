"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FiExternalLink, FiRefreshCw } from "react-icons/fi";
import boostTermsService from "./_service/boostTermsService";
import SectionEditor from "./_components/SectionEditor";
import FrenchEditor, { SECTIONS, frenchTypography } from "./_components/FrenchEditor";

const setNestedValue = (value, path, nextValue) => {
    const copy = structuredClone(value);
    let current = copy;
    path.slice(0, -1).forEach((part) => { current = current[part]; });
    current[path[path.length - 1]] = nextValue;
    return copy;
};

// backend এর error থেকে পড়ার মতো বার্তা বের করা
const errorMessage = (error, fallback) => {
    const body = error.response?.data;
    if (body?.errors?.length) return body.errors.slice(0, 3).join(" | ");
    return body?.message || fallback;
};

const ManageBoostTermsPage = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [language, setLanguage] = useState("en");

    const [frenchEditor, setFrenchEditor] = useState(null);
    const [frenchSnapshot, setFrenchSnapshot] = useState("");
    const [frenchLoading, setFrenchLoading] = useState(false);
    const [publishing, setPublishing] = useState(false);

    // ── English ──────────────────────────────────────────────
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const res = await boostTermsService.getBoostTerms();
            if (res.data?.success) setData(res.data.data);
        } catch (error) {
            toast.error(errorMessage(error, "Failed to load boost terms"));
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // একটা section save। অন্য section এ হাত পড়ে না (backend অনুপস্থিত key এ আগের মান রাখে)
    const saveSection = async (sectionKey, value) => {
        try {
            const res = await boostTermsService.updateBoostTerms({
                [sectionKey]: value,
                expectedUpdatedAt: data?.updatedAt,
            });
            if (res.data?.success) {
                setData(res.data.data);
                toast.success("Section saved. The public page may take about a minute to update.");
                return true;
            }
            return false;
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error("Another admin changed this page. Reload the page and try again.");
            } else {
                toast.error(errorMessage(error, "Save failed"));
            }
            return false;
        }
    };

    const handleReset = async () => {
        if (!window.confirm("Reset all English text to defaults? Prices, durations and the French translation are kept.")) return;
        try {
            const res = await boostTermsService.resetBoostTerms();
            if (res.data?.success) {
                setData(res.data.data);
                toast.success("English text reset to defaults.");
            }
        } catch (error) {
            toast.error(errorMessage(error, "Reset failed"));
        }
    };

    // ── French ───────────────────────────────────────────────
    const loadFrenchEditor = async () => {
        try {
            setFrenchLoading(true);
            const res = await boostTermsService.getFrenchTranslation();
            setFrenchEditor(res.data.data);
            setFrenchSnapshot(JSON.stringify(res.data.data.translatedContent));
        } catch (error) {
            toast.error(errorMessage(error, "Failed to load French content"));
        } finally {
            setFrenchLoading(false);
        }
    };

    const frenchDirty = Boolean(frenchEditor) && JSON.stringify(frenchEditor.translatedContent) !== frenchSnapshot;

    const switchLanguage = async (code) => {
        setLanguage(code);
        // French এ অসংরক্ষিত লেখা থাকলে আবার load করা হয় না, নইলে লেখা হারাবে
        if (code === "fr" && !frenchDirty) await loadFrenchEditor();
    };

    const publishFrench = async () => {
        try {
            setPublishing(true);
            const res = await boostTermsService.updateFrenchTranslation({
                content: frenchTypography(frenchEditor.translatedContent),
                expectedVersion: frenchEditor.versionNumber,
            });
            setFrenchEditor(res.data.data);
            setFrenchSnapshot(JSON.stringify(res.data.data.translatedContent));
            toast.success("French published. The public page may take about a minute to update.");
        } catch (error) {
            toast.error(errorMessage(error, "French publish failed"));
        } finally {
            setPublishing(false);
        }
    };

    // ── Render ───────────────────────────────────────────────
    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#F57C00]"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10">
            <div className="max-w-5xl mx-auto">
                {/* Page Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-gray-800 pb-6 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-[#F57C00]">Manage Boost Terms &amp; PPC Page</h1>
                        <p className="text-gray-400 mt-2 text-sm">
                            Sections follow the order of the public page, from the header down to the pricing table.
                        </p>
                        <a
                            href="/boost-terms-and-ppc"
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-orange-400"
                        >
                            <FiExternalLink /> View public page
                        </a>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <div className="flex rounded-xl border border-gray-700 p-1">
                            {["en", "fr"].map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => switchLanguage(code)}
                                    className={`rounded-lg px-4 py-2 font-bold uppercase ${language === code ? "bg-orange-600 text-white" : "text-gray-400"}`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>
                        {language === "en" && (
                            <button
                                onClick={handleReset}
                                className="flex items-center gap-2 px-4 py-2 bg-red-900/30 text-red-400 border border-red-900/50 rounded-xl hover:bg-red-900/50 transition-all text-sm font-medium"
                            >
                                <FiRefreshCw /> Reset text
                            </button>
                        )}
                    </div>
                </div>

                {!data && (
                    <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-6 text-sm text-gray-300">
                        Could not load the page content.{" "}
                        <button type="button" onClick={fetchData} className="font-bold text-orange-400 underline">
                            Try again
                        </button>
                    </div>
                )}

                {/* English: ভাষা বদলালেও mount থাকে, যাতে অসংরক্ষিত লেখা না হারায় */}
                {data && (
                    <div className={language === "en" ? "space-y-4" : "hidden"}>
                        {SECTIONS.map((section, index) => (
                            <React.Fragment key={section.key}>
                                <SectionEditor
                                    sectionKey={section.key}
                                    number={index + 1}
                                    title={section.title}
                                    hint={section.hint}
                                    data={data[section.key]}
                                    onSave={saveSection}
                                />
                                {section.key === "pricing" && (
                                    <SectionEditor
                                        sectionKey="businessValues"
                                        number="€"
                                        title="Prices and durations"
                                        hint="Shared by English and French. Changing a price never marks French as outdated."
                                        data={data.businessValues}
                                        onSave={saveSection}
                                    />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                )}

                {/* French */}
                {language === "fr" && (
                    frenchLoading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#F57C00]"></div>
                        </div>
                    ) : frenchEditor ? (
                        <FrenchEditor
                            editor={frenchEditor}
                            publishing={publishing}
                            onPublish={publishFrench}
                            onChange={(path, value) => setFrenchEditor((current) => ({
                                ...current,
                                translatedContent: setNestedValue(current.translatedContent, path, value),
                            }))}
                        />
                    ) : (
                        <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-6 text-sm text-gray-300">
                            Could not load the French content.{" "}
                            <button type="button" onClick={loadFrenchEditor} className="font-bold text-orange-400 underline">
                                Try again
                            </button>
                        </div>
                    )
                )}

                <div className="h-20" />
            </div>
        </div>
    );
};

export default ManageBoostTermsPage;
import React from 'react';
import { spaceRich } from '@/lib/boostTermsFormat';

const PayPerClick = ({ data, locale = 'en' }) => {
    const intro1 = spaceRich(data.intro1, locale);
    const intro2 = spaceRich(data.intro2, locale);
    const closing = spaceRich(data.closing, locale);

    return (
        <div className="relative overflow-hidden border-b border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#0F0F0E] rounded-2xl">
            {/* Background Glow Effect */}
            {/* <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-orange-500 opacity-[0.06] blur-[80px] rounded-full translate-x-1/4 -translate-y-1/4" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[200px] bg-orange-600 opacity-[0.03] blur-[100px] rounded-full -translate-x-1/4 translate-y-1/4" /> */}

            <div className="relative max-w-4xl mx-auto px-6 py-12">
                {/* Main Heading */}
                <h2 className="text-[35px] md:text-[40px] leading-[1.1] font-black tracking-tight text-zinc-900 dark:text-white mb-8">
                    {data.title.line1} <br />
                    <span className="text-[#F57C00]">{data.title.accent}</span>
                </h2>

                {/* Core Concept Description */}
                <div className="space-y-6 text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed max-w-3xl mb-12">
                    <p>
                        {intro1.before}<span className="font-semibold text-zinc-900 dark:text-zinc-200">{intro1.highlight}</span>{intro1.after}
                    </p>
                    <p>
                        {intro2.before}<span className="text-zinc-900 dark:text-zinc-200 font-medium border-b-2 border-orange-500/30">{intro2.highlight}</span>{intro2.after}
                    </p>
                </div>

                {/* Placement Areas */}
                <div className="mb-12">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-6 flex items-center gap-2">
                        <span className="w-8 h-px bg-zinc-300 dark:bg-zinc-700"></span>
                        {data.areasHeading}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {data.areas.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-center p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 backdrop-blur-sm text-center">
                                <span className="text-[15px] font-bold text-zinc-700 dark:text-zinc-300">{item}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Final Engagement Note */}
                <div className="mt-12 p-6 rounded-2xl bg-orange-50/50 dark:bg-orange-500/[0.02] border border-orange-100 dark:border-orange-500/10">
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-[16px]">
                        {closing.before}<span className="text-zinc-900 dark:text-zinc-200 font-semibold italic">{closing.highlight}</span>{closing.after}
                    </p>
                </div>

                {/* Meta Info */}
                <div className="mt-10 pt-8 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                    <span>{data.footerLeft}</span>
                    <span className="text-zinc-300 dark:text-zinc-700">{data.footerRight}</span>
                </div>
            </div>
        </div>
    );
};

export default PayPerClick; 
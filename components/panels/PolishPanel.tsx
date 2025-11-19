'use client';

import { useStore } from '@/store/useStore';
import { generateCompletion } from '@/services/ai';
import { Wand2, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

export default function PolishPanel() {
    const {
        apiKey,
        proposal,
        council,
        polishModelId,
        finalPolish, setFinalPolish,
        isPolishLoading, setPolishLoading
    } = useStore();

    const [copied, setCopied] = useState(false);

    const handlePolish = async () => {
        if (!proposal) return;
        setPolishLoading(true);

        const feedbackSummary = council
            .filter(c => c.feedback)
            .map(c => `REVIEWER (${c.name}): ${c.feedback}`)
            .join('\n\n');

        try {
            const result = await generateCompletion(
                apiKey,
                polishModelId,
                "You are an expert editor. Your goal is to synthesize a final version of a text based on the original draft and the feedback provided by a council of reviewers. Improve the draft by incorporating the valid points from the feedback while maintaining a cohesive voice.",
                `ORIGINAL DRAFT:\n${proposal}\n\nFEEDBACK FROM COUNCIL:\n${feedbackSummary}\n\nPlease rewrite the draft incorporating this feedback.`
            );
            setFinalPolish(result);
        } catch (error) {
            alert('Failed to generate polish.');
        } finally {
            setPolishLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(finalPolish);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="h-full flex flex-col gap-6 p-6 overflow-y-auto scrollbar-hide border-l border-white/5 bg-black/20">
            <div className="flex items-center gap-2 text-xl font-bold text-white/90">
                <Wand2 className="w-6 h-6 text-green-400" />
                <h2>Final Polish</h2>
            </div>

            <div className="glass-panel rounded-xl p-4 space-y-4">
                <p className="text-sm text-white/60">
                    Synthesize the proposal and all council feedback into a final version.
                </p>
                <button
                    onClick={handlePolish}
                    disabled={isPolishLoading || !proposal}
                    className="w-full py-3 rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold text-sm shadow-lg shadow-green-900/20 flex items-center justify-center gap-2"
                >
                    {isPolishLoading ? <Wand2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    Synthesize & Rewrite
                </button>
            </div>

            {finalPolish && (
                <div className="flex-1 glass-panel rounded-xl p-6 relative animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="absolute top-4 right-4">
                        <button
                            onClick={copyToClipboard}
                            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
                        >
                            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>{finalPolish}</ReactMarkdown>
                    </div>
                </div>
            )}
        </div>
    );
}

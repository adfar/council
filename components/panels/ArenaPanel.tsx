'use client';

import { useStore } from '@/store/useStore';
import { generateCompletion } from '@/services/ai';
import { Play, MessageSquare, RefreshCw, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';

export default function ArenaPanel() {
    const {
        apiKey,
        prompt, setPrompt,
        proposerModelId, proposal, setProposal, isProposerLoading, setProposerLoading,
        council, updateCouncilMember
    } = useStore();

    const handlePropose = async () => {
        if (!prompt) return;
        setProposerLoading(true);
        try {
            const result = await generateCompletion(
                apiKey,
                proposerModelId,
                "You are a helpful AI assistant. Please fulfill the user's request.",
                prompt
            );
            setProposal(result);
        } catch (error) {
            alert('Failed to generate proposal. Check API Key.');
        } finally {
            setProposerLoading(false);
        }
    };

    const handleCritique = async () => {
        if (!proposal) return;

        // Trigger all council members in parallel
        council.forEach(async (member) => {
            updateCouncilMember(member.id, { isLoading: true, feedback: '' });

            try {
                const feedback = await generateCompletion(
                    apiKey,
                    member.modelId,
                    `You are a member of a review council. Your name is ${member.name}. Your persona is: ${member.persona}. 
           Critique the following proposal. Be specific and constructive based on your persona.`,
                    `PROPOSAL:\n${proposal}`
                );
                updateCouncilMember(member.id, { feedback, isLoading: false });
            } catch (error) {
                updateCouncilMember(member.id, { feedback: 'Error generating feedback.', isLoading: false });
            }
        });
    };

    return (
        <div className="h-full flex flex-col gap-6 p-6 overflow-y-auto scrollbar-hide">
            {/* Input Section */}
            <div className="glass-panel rounded-2xl p-1">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Enter your prompt here... (e.g., 'Write a cold email to a potential client')"
                    className="w-full h-24 p-4 bg-transparent border-none resize-none focus:ring-0 text-lg placeholder:text-white/20"
                />
                <div className="flex justify-end p-2 border-t border-white/5">
                    <button
                        onClick={handlePropose}
                        disabled={isProposerLoading || !prompt}
                        className="flex items-center gap-2 px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium text-sm shadow-lg shadow-blue-900/20"
                    >
                        {isProposerLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
                        Generate Proposal
                    </button>
                </div>
            </div>

            {/* Proposal Display */}
            <div className="flex-1 min-h-[300px] glass-panel rounded-2xl p-6 relative group">
                <div className="absolute top-4 left-4 text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-3 h-3" />
                    The Proposal
                </div>

                <div className="mt-6 prose prose-invert prose-sm max-w-none">
                    {proposal ? (
                        <ReactMarkdown>{proposal}</ReactMarkdown>
                    ) : (
                        <div className="h-full flex items-center justify-center text-white/20 italic">
                            Proposal will appear here...
                        </div>
                    )}
                </div>

                {proposal && (
                    <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={handleCritique}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-medium shadow-lg shadow-purple-900/20"
                        >
                            <MessageSquare className="w-4 h-4" />
                            Summon Council
                        </button>
                    </div>
                )}
            </div>

            {/* Council Grid */}
            {council.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {council.map((member) => (
                        <div key={member.id} className="glass-panel rounded-xl p-5 flex flex-col gap-3 min-h-[200px]">
                            <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                                    <span className="font-bold text-sm">{member.name}</span>
                                </div>
                                <span className="text-xs text-white/40">{member.modelId.split('/')[1]}</span>
                            </div>

                            <div className="flex-1 text-sm text-white/80 overflow-y-auto max-h-[300px] scrollbar-hide">
                                {member.isLoading ? (
                                    <div className="flex items-center gap-2 text-white/40 animate-pulse">
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                        Thinking...
                                    </div>
                                ) : member.feedback ? (
                                    <ReactMarkdown>{member.feedback}</ReactMarkdown>
                                ) : (
                                    <span className="text-white/20 italic">Waiting for proposal...</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

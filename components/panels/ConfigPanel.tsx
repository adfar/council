'use client';

import { useStore, AVAILABLE_MODELS } from '@/store/useStore';
import { Plus, Trash2, Settings, Key } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ConfigPanel() {
    const {
        apiKey, setApiKey,
        proposerModelId, setProposerModelId,
        council, addCouncilMember, removeCouncilMember, updateCouncilMember
    } = useStore();

    return (
        <div className="h-full flex flex-col gap-6 p-6 overflow-y-auto scrollbar-hide">
            <div className="flex items-center gap-2 text-xl font-bold text-white/90">
                <Settings className="w-6 h-6 text-blue-400" />
                <h2>Configuration</h2>
            </div>

            {/* API Key Section */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-white/60 flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    OpenRouter API Key
                </label>
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-or-..."
                    className="w-full p-3 rounded-lg glass-input text-sm text-white"
                />
                <p className="text-xs text-white/40">
                    Keys are stored locally in your browser.
                </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Proposer Section */}
            <div className="space-y-3">
                <label className="text-sm font-medium text-blue-300">Proposer Model</label>
                <select
                    value={proposerModelId}
                    onChange={(e) => setProposerModelId(e.target.value)}
                    className="w-full p-3 rounded-lg glass-input text-sm text-white [&>option]:bg-gray-900"
                >
                    {AVAILABLE_MODELS.map(m => (
                        <option key={m.id} value={m.id}>{m.name} ({m.provider})</option>
                    ))}
                </select>
            </div>

            <div className="h-px bg-white/10" />

            {/* Council Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-purple-300">The Council</label>
                    <button
                        onClick={addCouncilMember}
                        className="p-1.5 rounded-md glass-button hover:text-purple-300"
                        title="Add Reviewer"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>

                <div className="space-y-4">
                    {council.map((member, index) => (
                        <div key={member.id} className="p-4 rounded-xl glass-panel space-y-3 group">
                            <div className="flex items-center justify-between">
                                <input
                                    value={member.name}
                                    onChange={(e) => updateCouncilMember(member.id, { name: e.target.value })}
                                    className="bg-transparent border-none p-0 text-sm font-bold text-white focus:ring-0 w-32"
                                />
                                <button
                                    onClick={() => removeCouncilMember(member.id)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>

                            <select
                                value={member.modelId}
                                onChange={(e) => updateCouncilMember(member.id, { modelId: e.target.value })}
                                className="w-full p-2 rounded-md glass-input text-xs text-white/80 [&>option]:bg-gray-900"
                            >
                                {AVAILABLE_MODELS.map(m => (
                                    <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                            </select>

                            <textarea
                                value={member.persona}
                                onChange={(e) => updateCouncilMember(member.id, { persona: e.target.value })}
                                placeholder="Define persona..."
                                className="w-full p-2 rounded-md glass-input text-xs text-white/70 min-h-[80px] resize-none"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Role = 'proposer' | 'council';

export interface ModelConfig {
    id: string;
    name: string;
    provider: string;
}

export interface CouncilMember {
    id: string;
    modelId: string;
    name: string;
    persona: string;
    feedback: string;
    isLoading: boolean;
}

interface AppState {
    // Configuration
    apiKey: string;
    setApiKey: (key: string) => void;

    // Proposer State
    proposerModelId: string;
    setProposerModelId: (id: string) => void;
    prompt: string;
    setPrompt: (prompt: string) => void;
    proposal: string;
    isProposerLoading: boolean;
    setProposal: (text: string) => void;
    setProposerLoading: (loading: boolean) => void;

    // Council State
    council: CouncilMember[];
    addCouncilMember: () => void;
    removeCouncilMember: (id: string) => void;
    updateCouncilMember: (id: string, updates: Partial<CouncilMember>) => void;

    // Polish State
    polishModelId: string;
    finalPolish: string;
    isPolishLoading: boolean;
    setPolishModelId: (id: string) => void;
    setFinalPolish: (text: string) => void;
    setPolishLoading: (loading: boolean) => void;

    // Reset
    resetSession: () => void;
}

export const AVAILABLE_MODELS: ModelConfig[] = [
    { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
    { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
    { id: 'google/gemini-pro-1.5', name: 'Gemini 1.5 Pro', provider: 'Google' },
    { id: 'meta-llama/llama-3-70b-instruct', name: 'Llama 3 70B', provider: 'Meta' },
    { id: 'mistralai/mistral-large', name: 'Mistral Large', provider: 'Mistral' },
];

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            apiKey: '',
            setApiKey: (key) => set({ apiKey: key }),

            proposerModelId: 'openai/gpt-4o',
            setProposerModelId: (id) => set({ proposerModelId: id }),

            prompt: '',
            setPrompt: (prompt) => set({ prompt }),

            proposal: '',
            isProposerLoading: false,
            setProposal: (text) => set({ proposal: text }),
            setProposerLoading: (loading) => set({ isProposerLoading: loading }),

            council: [
                {
                    id: '1',
                    modelId: 'anthropic/claude-3.5-sonnet',
                    name: 'Reviewer A',
                    persona: 'Act as a harsh editor. Focus on brevity and clarity.',
                    feedback: '',
                    isLoading: false
                },
                {
                    id: '2',
                    modelId: 'google/gemini-pro-1.5',
                    name: 'Reviewer B',
                    persona: 'Act as a creative director. Focus on tone and engagement.',
                    feedback: '',
                    isLoading: false
                }
            ],
            addCouncilMember: () => set((state) => ({
                council: [
                    ...state.council,
                    {
                        id: crypto.randomUUID(),
                        modelId: 'meta-llama/llama-3-70b-instruct',
                        name: `Reviewer ${String.fromCharCode(65 + state.council.length)}`,
                        persona: 'Provide constructive criticism.',
                        feedback: '',
                        isLoading: false
                    }
                ]
            })),
            removeCouncilMember: (id) => set((state) => ({
                council: state.council.filter((m) => m.id !== id)
            })),
            updateCouncilMember: (id, updates) => set((state) => ({
                council: state.council.map((m) => m.id === id ? { ...m, ...updates } : m)
            })),

            polishModelId: 'openai/gpt-4o',
            finalPolish: '',
            isPolishLoading: false,
            setPolishModelId: (id) => set({ polishModelId: id }),
            setFinalPolish: (text) => set({ finalPolish: text }),
            setPolishLoading: (loading) => set({ isPolishLoading: loading }),

            resetSession: () => set({
                prompt: '',
                proposal: '',
                finalPolish: '',
                council: [
                    {
                        id: '1',
                        modelId: 'anthropic/claude-3.5-sonnet',
                        name: 'Reviewer A',
                        persona: 'Act as a harsh editor. Focus on brevity and clarity.',
                        feedback: '',
                        isLoading: false
                    },
                    {
                        id: '2',
                        modelId: 'google/gemini-pro-1.5',
                        name: 'Reviewer B',
                        persona: 'Act as a creative director. Focus on tone and engagement.',
                        feedback: '',
                        isLoading: false
                    }
                ] // Resetting council feedback but keeping config could be better, but let's full reset for now or maybe just clear feedback
            }),
        }),
        {
            name: 'council-storage',
            partialize: (state) => ({
                apiKey: state.apiKey,
                proposerModelId: state.proposerModelId,
                council: state.council, // Persist council config
                polishModelId: state.polishModelId
            }),
        }
    )
);

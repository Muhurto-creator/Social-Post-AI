
import React, { useState } from 'react';
import { Tone } from '../types';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface InputFormProps {
    onGenerate: (idea: string, tone: Tone) => void;
    isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
    const [idea, setIdea] = useState<string>('');
    const [tone, setTone] = useState<Tone>(Tone.Professional);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (idea.trim()) {
            onGenerate(idea, tone);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 p-6 rounded-xl shadow-2xl space-y-6">
            <div>
                <label htmlFor="idea" className="block text-sm font-medium text-gray-300 mb-2">
                    Enter your idea or URL
                </label>
                <textarea
                    id="idea"
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    placeholder="e.g., A new product launch for eco-friendly sneakers..."
                    className="w-full h-24 p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                    required
                />
            </div>

            <div>
                <span className="block text-sm font-medium text-gray-300 mb-2">Choose a tone</span>
                <div className="flex flex-wrap gap-3">
                    {Object.values(Tone).map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => setTone(t)}
                            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                                tone === t
                                    ? 'bg-cyan-500 text-white shadow-md'
                                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg"
            >
                {isLoading ? (
                    <>
                        <SpinnerIcon />
                        Generating...
                    </>
                ) : (
                    'Generate Content'
                )}
            </button>
        </form>
    );
};

import React, { useState, useCallback } from 'react';
import { InputForm } from './components/InputForm';
import { PostCard } from './components/PostCard';
import { Chatbot } from './components/Chatbot';
import { ChatIcon } from './components/icons/ChatIcon';
import { Platform, Tone, PostData } from './types';
import { generatePostText, generateImage } from './services/geminiService';

const App: React.FC = () => {
    const [posts, setPosts] = useState<Record<string, PostData> | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isChatOpen, setChatOpen] = useState<boolean>(false);

    const getAspectRatio = (platform: Platform): '1:1' | '16:9' | '4:3' => {
        switch (platform) {
            case Platform.Instagram: return '1:1';
            case Platform.Twitter: return '16:9';
            case Platform.LinkedIn: return '4:3';
            default: return '1:1';
        }
    };

    const handleGenerate = useCallback(async (idea: string, tone: Tone) => {
        setIsLoading(true);
        setError(null);
        
        const initialPosts: Record<string, PostData> = {
            [Platform.LinkedIn]: { platform: Platform.LinkedIn, text: '', imageUrl: '', isLoading: true },
            [Platform.Twitter]: { platform: Platform.Twitter, text: '', imageUrl: '', isLoading: true },
            [Platform.Instagram]: { platform: Platform.Instagram, text: '', imageUrl: '', isLoading: true },
        };
        setPosts(initialPosts);

        const platforms = [Platform.LinkedIn, Platform.Twitter, Platform.Instagram];

        await Promise.allSettled(platforms.map(async (platform) => {
            try {
                // 1. Generate text and image prompt
                const { text, imagePrompt, sources } = await generatePostText(idea, tone, platform);
                
                const webSources = sources?.map(chunk => chunk.web).filter(Boolean);

                setPosts(prev => prev ? ({
                    ...prev,
                    [platform]: { ...prev[platform], text, sources: webSources }
                }) : null);

                // 2. Generate image
                const aspectRatio = getAspectRatio(platform);
                const imageUrl = await generateImage(imagePrompt, aspectRatio);

                setPosts(prev => prev ? ({
                    ...prev,
                    [platform]: { ...prev[platform], imageUrl, isLoading: false }
                }) : null);

            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
                console.error(`Failed to generate content for ${platform}:`, err);
                setPosts(prev => prev ? ({
                    ...prev,
                    [platform]: { ...prev[platform], error: errorMessage, isLoading: false }
                }) : null);
            }
        }));

        setIsLoading(false);
    }, []);

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <header className="text-center mb-12">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        Social Media Content Genie
                    </h1>
                    <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
                        Your AI-powered partner for creating engaging social media content across platforms.
                    </p>
                </header>

                <main>
                    <div className="max-w-3xl mx-auto mb-12">
                        <InputForm onGenerate={handleGenerate} isLoading={isLoading} />
                    </div>

                    {error && <div className="text-center text-red-400 mb-8">{error}</div>}
                    
                    {posts && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* FIX: Explicitly type the 'post' variable to 'PostData' to resolve a TypeScript type inference issue. */}
                            {Object.values(posts).map((post: PostData) => (
                                <PostCard key={post.platform} data={post} />
                            ))}
                        </div>
                    )}
                </main>
            </div>
            
            <button
                onClick={() => setChatOpen(!isChatOpen)}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform duration-300 z-50"
                aria-label="Toggle Chat"
            >
                <ChatIcon />
            </button>
            <Chatbot isOpen={isChatOpen} onClose={() => setChatOpen(false)} />
        </div>
    );
};

export default App;
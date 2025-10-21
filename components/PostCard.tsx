
import React from 'react';
import { PostData, Platform } from '../types';
import { LinkedInIcon } from './icons/LinkedInIcon';
import { TwitterIcon } from './icons/TwitterIcon';
import { InstagramIcon } from './icons/InstagramIcon';

interface PostCardProps {
    data: PostData;
}

const PlatformIcon: React.FC<{ platform: Platform }> = ({ platform }) => {
    switch (platform) {
        case Platform.LinkedIn:
            return <LinkedInIcon />;
        case Platform.Twitter:
            return <TwitterIcon />;
        case Platform.Instagram:
            return <InstagramIcon />;
        default:
            return null;
    }
};

const SkeletonLoader: React.FC = () => (
    <div className="animate-pulse space-y-4">
        <div className="h-64 bg-gray-700 rounded-lg"></div>
        <div className="space-y-2">
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
        </div>
    </div>
);

export const PostCard: React.FC<PostCardProps> = ({ data }) => {
    return (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl overflow-hidden flex flex-col h-full">
            <div className="p-6 flex items-center gap-4 bg-gray-800/70 border-b border-gray-700">
                <PlatformIcon platform={data.platform} />
                <h3 className="text-xl font-bold text-white">{data.platform}</h3>
            </div>
            <div className="p-6 flex-grow">
                {data.isLoading ? (
                    <SkeletonLoader />
                ) : data.error ? (
                    <div className="text-red-400 text-center flex flex-col items-center justify-center h-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-sm">{data.error}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {data.imageUrl && (
                             <img src={data.imageUrl} alt={`${data.platform} post visual`} className="w-full h-64 object-cover rounded-lg shadow-md" />
                        )}
                        <p className="text-gray-300 whitespace-pre-wrap">{data.text}</p>
                        {data.sources && data.sources.length > 0 && (
                             <div className="pt-4 border-t border-gray-700">
                                 <h4 className="text-sm font-semibold text-gray-400 mb-2">Sources:</h4>
                                 <ul className="space-y-1">
                                     {data.sources.map((source, index) => (
                                         <li key={index}>
                                             <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 text-xs break-all">
                                                 {source.title || source.uri}
                                             </a>
                                         </li>
                                     ))}
                                 </ul>
                             </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

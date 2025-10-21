
export enum Platform {
  LinkedIn = 'LinkedIn',
  Twitter = 'Twitter/X',
  Instagram = 'Instagram',
}

export enum Tone {
  Professional = 'Professional',
  Witty = 'Witty',
  Urgent = 'Urgent',
}

export interface PostData {
  platform: Platform;
  text: string;
  imageUrl: string;
  sources?: { uri: string; title: string }[];
  isLoading: boolean;
  error?: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

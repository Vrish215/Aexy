import { Bot } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import './typing.css';

interface TypingIndicatorProps {
  avatar: string;
}

export function TypingIndicator({ avatar }: TypingIndicatorProps) {
  return (
    <div className="flex items-end gap-3 justify-start">
      <Avatar className="h-8 w-8">
        <AvatarImage src={avatar} alt="AI Avatar" />
        <AvatarFallback><Bot /></AvatarFallback>
      </Avatar>
      <div className="max-w-md rounded-lg p-3 bg-card border">
        <div className="typing">
          <div className="typing__dot"></div>
          <div className="typing__dot"></div>
          <div className="typing__dot"></div>
        </div>
      </div>
    </div>
  );
}

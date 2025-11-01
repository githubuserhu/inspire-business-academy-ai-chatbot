import React from 'react';
import { InspireAILogoIcon } from '../common/icons';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex items-end gap-3 my-4 justify-start">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-black flex items-center justify-center text-white">
        <InspireAILogoIcon className="w-5 h-5" />
      </div>
      <div className="max-w-xs px-4 py-3 rounded-2xl bg-gray-100 rounded-bl-none">
        <div className="flex items-center justify-center space-x-1">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
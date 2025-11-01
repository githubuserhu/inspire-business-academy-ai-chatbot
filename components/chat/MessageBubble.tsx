import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../../types';
import { InspireAILogoIcon, UserIcon, ClipboardIcon, CheckIcon, SpeakerIcon, PauseIcon } from '../common/icons';

interface MessageBubbleProps {
  message: Message;
}

// Create a single AudioContext instance to be reused for performance.
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const [isCopied, setIsCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleCopy = () => {
    if (isCopied || !message.text) return;
    navigator.clipboard.writeText(message.text).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  // A self-contained component for the new audio player UI
  const AudioPlayer = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [waveformPoints, setWaveformPoints] = useState<number[]>([]);
  
    // Effect to process the audio file and generate waveform data
    useEffect(() => {
      if (!message.audioSrc) return;
  
      const generateWaveform = async () => {
        try {
          const response = await fetch(message.audioSrc);
          const arrayBuffer = await response.arrayBuffer();
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
          
          const rawData = audioBuffer.getChannelData(0);
          const samples = 120; // Number of waveform bars
          const blockSize = Math.floor(rawData.length / samples);
          const filteredData: number[] = [];
          for (let i = 0; i < samples; i++) {
            let blockStart = blockSize * i;
            let sum = 0;
            for (let j = 0; j < blockSize; j++) {
              sum += Math.abs(rawData[blockStart + j]);
            }
            filteredData.push(sum / blockSize);
          }
          
          const max = Math.max(...filteredData);
          const multiplier = max > 0 ? Math.pow(max, -1) : 1;
          setWaveformPoints(filteredData.map(n => n * multiplier));
        } catch (error) {
          console.error("Error generating waveform:", error);
        }
      };
      
      generateWaveform();
    }, [message.audioSrc]);
  
    // Effect to draw the waveform on the canvas
    useEffect(() => {
      if (!canvasRef.current || waveformPoints.length === 0) return;
  
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
  
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
  
      const barWidth = width / waveformPoints.length;
      const progress = duration > 0 ? currentTime / duration : 0;
  
      waveformPoints.forEach((point, i) => {
        const barHeight = Math.max(1, point * height);
        const x = i * barWidth;
        const y = (height - barHeight) / 2;
        
        const isPlayed = (x / width) < progress;
        ctx.fillStyle = isPlayed ? (isUser ? '#FFFFFF' : '#000000') : '#9CA3AF';
        
        ctx.fillRect(x, y, barWidth - (barWidth > 2 ? 1 : 0), barHeight);
      });
  
    }, [waveformPoints, currentTime, duration, isUser]);
  
    const handlePlayPause = () => {
      if (audioRef.current) {
        isPlaying ? audioRef.current.pause() : audioRef.current.play();
      }
    };
    
    const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!audioRef.current || duration === 0) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const seekPercentage = clickX / rect.width;
      audioRef.current.currentTime = duration * seekPercentage;
    };

    const formatTime = (seconds: number) => {
        if (isNaN(seconds) || seconds === 0) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };
  
    return (
      <div className="flex items-center gap-3 w-full">
        <button
          onClick={handlePlayPause}
          className={`flex-shrink-0 p-2 rounded-full transition-colors ${isUser ? 'bg-white/20 hover:bg-white/40' : 'bg-gray-200 hover:bg-gray-300'}`}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying 
            ? <PauseIcon className={`w-5 h-5 ${isUser ? 'text-white' : 'text-black'}`} /> 
            : <SpeakerIcon className={`w-5 h-5 ${isUser ? 'text-white' : 'text-black'}`} />
          }
        </button>
        <div className="flex-1 relative cursor-pointer h-10" onClick={handleSeek}>
          <canvas ref={canvasRef} className="w-full h-full" width="200" height="40" />
        </div>
        <span className={`text-xs w-20 text-right font-mono ${isUser ? 'text-gray-300' : 'text-gray-500'}`}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <audio
          ref={audioRef}
          src={message.audioSrc}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
              setIsPlaying(false);
              setCurrentTime(0); // Reset progress on end
          }}
          onLoadedMetadata={() => audioRef.current && setDuration(audioRef.current.duration)}
          onTimeUpdate={() => audioRef.current && setCurrentTime(audioRef.current.currentTime)}
          preload="metadata"
          hidden
        />
      </div>
    );
  };


  return (
    <div className={`flex items-end gap-3 my-2 animate-fade-in-up group ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-black flex items-center justify-center text-white shadow-md">
          <InspireAILogoIcon className="w-6 h-6" />
        </div>
      )}
      <div className={`max-w-xs md:max-w-md lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md ${
          isUser 
            ? 'bg-black text-white rounded-br-none' 
            : 'bg-gray-100 text-black rounded-bl-none'
        }`}
      >
        {isUser && message.audioSrc ? (
            <AudioPlayer />
        ) : (
            <p className="text-base break-words">{message.text}</p>
        )}

        {!isUser && message.audioSrc && (
          <div className="mt-2 border-t pt-2 border-gray-500/20">
            <AudioPlayer />
          </div>
        )}
        
        <div className={`text-xs mt-2 flex items-center justify-end gap-2 ${isUser ? 'text-gray-300' : 'text-gray-500'}`}>
           {message.text && (
                <button 
                    onClick={handleCopy}
                    className={`opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-gray-400 disabled:cursor-default ${isUser ? 'hover:text-white' : 'hover:text-black'}`}
                    aria-label={isCopied ? "Copied" : "Copy to clipboard"}
                    disabled={isCopied}
                >
                    {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <ClipboardIcon className="w-4 h-4" />}
                </button>
            )}
          <span>{time}</span>
        </div>
      </div>
       {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 shadow-md">
          <UserIcon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useLocalStorage from '../../hooks/useLocalStorage';
import { getBotResponse, getBotResponseFromAudio, getTextToSpeechAudio } from '../../services/geminiService';
import { Message, NotificationType } from '../../types';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { SendIcon, MicrophoneIcon } from '../common/icons';
import { useAppContext } from '../../context/AppContext';
import { decodeBase64, pcmToWavBlob } from '../../utils/audioUtils';

// Simple in-memory cache for FAQs
const faqCache = new Map<string, string>();

const ChatPage: React.FC = () => {
  const [deviceId, setDeviceId] = useLocalStorage<string>('deviceId', '');
  const [messages, setMessages] = useLocalStorage<Message[]>(`chatHistory_${deviceId}`, []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const { academyData, addNotification } = useAppContext();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!deviceId) {
      setDeviceId(`user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
    }
  }, [deviceId, setDeviceId]);
  
  const addBotMessage = useCallback(async (text: string, currentDeviceId: string) => {
    let audioUrl = '';
    try {
      const base64Audio = await getTextToSpeechAudio(text);
      if (base64Audio) {
        // FIX: Decode the base64 audio and convert the raw PCM data to a playable WAV format.
        const pcmData = decodeBase64(base64Audio);
        // The Gemini TTS model provides 16-bit PCM at a 24kHz sample rate, single channel.
        const wavBlob = pcmToWavBlob(pcmData, 24000, 1, 16);
        audioUrl = URL.createObjectURL(wavBlob);
      }
    } catch (audioError) {
      console.error("Failed to generate TTS audio:", audioError);
    }

    const botMessage: Message = {
      id: `bot-${Date.now()}`,
      text,
      sender: 'bot',
      timestamp: new Date().toISOString(),
      audioSrc: audioUrl || undefined,
    };

    setMessages(prev => [...prev, botMessage]);

    const updatedSharedChats = JSON.parse(localStorage.getItem('shared_chats') || '{}');
    if (updatedSharedChats[currentDeviceId]) {
      updatedSharedChats[currentDeviceId].push(botMessage);
      localStorage.setItem('shared_chats', JSON.stringify(updatedSharedChats));
    }
  }, [setMessages]);

  useEffect(() => {
     if(messages.length === 0 && deviceId){
        const welcomeText = `Welcome to THE INSPIRE AI. How may I help you today with your questions about courses, admissions, or fees?`;
        addBotMessage(welcomeText, deviceId);
     }
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = useCallback(async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text: input,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    const currentInput = input;
    const currentDeviceId = deviceId;
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    addNotification(NotificationType.CHAT_SHARED, `New message from ${currentDeviceId.substring(0, 10)}...: "${currentInput.substring(0, 30)}..."`);
    const sharedChats = JSON.parse(localStorage.getItem('shared_chats') || '{}');
    if (!sharedChats[currentDeviceId]) sharedChats[currentDeviceId] = [];
    sharedChats[currentDeviceId].push(userMessage);
    localStorage.setItem('shared_chats', JSON.stringify(sharedChats));

    try {
      const cachedResponse = faqCache.get(currentInput.toLowerCase().trim());
      let botResponseText: string;
      if (cachedResponse) {
        botResponseText = cachedResponse;
      } else {
        botResponseText = await getBotResponse(currentInput, academyData);
        if (currentInput.includes('?')) {
            faqCache.set(currentInput.toLowerCase().trim(), botResponseText);
        }
      }
      
      await addBotMessage(botResponseText, currentDeviceId);

    } catch (error) {
      console.error(error);
      const errorMessageText = "I'm sorry, I'm having trouble connecting right now. Please try again later.";
      await addBotMessage(errorMessageText, currentDeviceId);
      addNotification(NotificationType.API_ERROR, "Gemini API call failed.");
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, deviceId, addNotification, academyData, addBotMessage, setMessages]);

  const blobToBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
        if (typeof reader.result === 'string') {
            resolve(reader.result.split(',')[1]);
        } else {
            reject(new Error("Failed to convert blob to base64"));
        }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const handleStartRecording = async () => {
    if (isLoading || isRecording) return;
    setPermissionError(null);
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const options = { mimeType: 'audio/webm' };
        const mediaRecorder = new MediaRecorder(stream, options);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: options.mimeType });
            const audioUrl = URL.createObjectURL(audioBlob);
            const currentDeviceId = deviceId; 

            const userMessage: Message = {
                id: `user-${Date.now()}`,
                text: '', // No text, it's an audio message
                sender: 'user',
                timestamp: new Date().toISOString(),
                audioSrc: audioUrl,
            };

            setMessages(prev => [...prev, userMessage]);
            setIsLoading(true);

            try {
                const base64Audio = await blobToBase64(audioBlob);
                const botResponseText = await getBotResponseFromAudio({ data: base64Audio, mimeType: options.mimeType }, academyData);
                
                await addBotMessage(botResponseText, currentDeviceId);

            } catch (error) {
               console.error(error);
                const errorMessageText = "I'm sorry, I couldn't process the audio. Please try again.";
                await addBotMessage(errorMessageText, currentDeviceId);
                addNotification(NotificationType.API_ERROR, "Gemini API audio call failed.");
            } finally {
                setIsLoading(false);
                stream.getTracks().forEach(track => track.stop());
            }
        };

        mediaRecorder.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Error getting microphone access:", err);
        setPermissionError("Microphone access denied. Please enable it in your browser settings.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    const welcomeText = `Welcome to THE INSPIRE AI. How may I help you today?`;
    const welcomeMessage: Message = {
      id: `bot-${Date.now()}`,
      text: welcomeText,
      sender: 'bot',
      timestamp: new Date().toISOString(),
    };
    setMessages([welcomeMessage]);
    addBotMessage(welcomeText, deviceId);
  };

  return (
    <div className="flex flex-col h-screen bg-white font-sans antialiased">
      <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center shadow-sm z-10">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
          THE INSPIRE AI
        </h1>
        <Link to="/admin/login" className="text-sm font-medium text-gray-600 hover:underline">
          Admin Panel
        </Link>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-white">
        <div className="max-w-4xl mx-auto space-y-2">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="bg-white p-4 border-t border-gray-200 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          {permissionError && <p className="text-xs text-red-500 mb-2 text-center">{permissionError}</p>}
          <div className="flex items-center bg-gray-100 rounded-lg p-2 gap-2 shadow-inner">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything in English or Urdu..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-500 px-3 py-1"
              disabled={isLoading || isRecording}
            />
            <button
                onMouseDown={handleStartRecording}
                onMouseUp={handleStopRecording}
                onTouchStart={handleStartRecording}
                onTouchEnd={handleStopRecording}
                disabled={isLoading}
                className={`p-2 rounded-full transition-colors ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
                aria-label={isRecording ? 'Recording... Release to send' : 'Press and hold to record'}
              >
                <MicrophoneIcon className="w-5 h-5" />
            </button>
            <button
              onClick={handleSend}
              disabled={isLoading || input.trim() === '' || isRecording}
              className="bg-black text-white rounded-lg p-2 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              aria-label="Send message"
            >
              <SendIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center justify-between mt-2 px-2 text-xs text-gray-500">
             <p className="text-left mr-auto">
                All conversations are shared with an admin for support purposes.
             </p>
             <button onClick={clearChat} className="hover:text-black hover:underline flex-shrink-0 ml-4 font-medium">
               End Session
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ChatPage;
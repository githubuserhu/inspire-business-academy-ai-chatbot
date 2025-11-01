

import React, { useState, useEffect } from 'react';
import { Message } from '../../types';
import MessageBubble from '../chat/MessageBubble';

type SharedChatsType = {
  [deviceId: string]: Message[];
};

interface ChatListItem {
  deviceId: string;
  messageCount: number;
  firstUserMessage: string;
}

const HistoryPage: React.FC = () => {
    const [sharedChats, setSharedChats] = useState<SharedChatsType>({});
    const [chatList, setChatList] = useState<ChatListItem[]>([]);
    const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

    useEffect(() => {
        // Simulation: load shared chats from localStorage
        const chats: SharedChatsType = JSON.parse(localStorage.getItem('shared_chats') || '{}');
        setSharedChats(chats);

        const listItems: ChatListItem[] = Object.entries(chats).map(([deviceId, messages]) => {
            const firstUserMsg = messages.find(m => m.sender === 'user');
            return {
                deviceId,
                messageCount: messages.length,
                firstUserMessage: firstUserMsg ? firstUserMsg.text : 'No user messages yet.'
            };
        });
        
        // Sort by most recent message in the conversation
        listItems.sort((a, b) => {
          const lastMsgA = chats[a.deviceId][chats[a.deviceId].length - 1];
          const lastMsgB = chats[b.deviceId][chats[b.deviceId].length - 1];
          return new Date(lastMsgB.timestamp).getTime() - new Date(lastMsgA.timestamp).getTime();
        });


        setChatList(listItems);

        if (listItems.length > 0) {
            setSelectedChatId(listItems[0].deviceId);
        }
    }, []);

    const selectedMessages = selectedChatId ? sharedChats[selectedChatId] : [];

    return (
        <div className="flex h-[calc(100vh-8rem)] bg-white rounded-lg shadow-md border border-gray-200">
            <div className="w-1/3 border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold">Shared Chats</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {chatList.length > 0 ? chatList.map(chat => (
                        <div
                            key={chat.deviceId}
                            onClick={() => setSelectedChatId(chat.deviceId)}
                            className={`p-4 cursor-pointer border-l-4 ${
                                selectedChatId === chat.deviceId 
                                    ? 'bg-gray-100 border-black' 
                                    : 'border-transparent hover:bg-gray-50'
                            }`}
                        >
                            <p className="font-semibold text-sm truncate" title={chat.deviceId}>User: {chat.deviceId}</p>
                            <p className="text-sm text-gray-700 mt-1 italic truncate">"{chat.firstUserMessage}"</p>
                            <p className="text-xs text-gray-500 mt-2">{chat.messageCount} messages</p>
                        </div>
                    )) : (
                        <p className="p-4 text-center text-gray-500">No chats have been shared by users.</p>
                    )}
                </div>
            </div>
            <div className="w-2/3 flex flex-col bg-gray-50">
                <div className="p-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold">{selectedChatId ? `Conversation with ${selectedChatId}` : 'Select a chat to view'}</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    {selectedChatId && selectedMessages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    {!selectedChatId && (
                         <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500">Select a chat from the left panel to view the history.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryPage;
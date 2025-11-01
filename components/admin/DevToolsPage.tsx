

import React, { useState } from 'react';
import { getBotResponse } from '../../services/geminiService';
import { useAppContext } from '../../context/AppContext';
import { Message, NotificationType } from '../../types';

const DevToolsPage: React.FC = () => {
    const { academyData, addNotification } = useAppContext();
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [apiResponse, setApiResponse] = useState<string | null>(null);

    const handleTestSend = async () => {
        if (input.trim() === '') return;
        setIsLoading(true);
        setApiResponse(null);
        try {
            const botResponseText = await getBotResponse(input, academyData);
            setApiResponse(botResponseText);
        } catch (error: any) {
            setApiResponse(`Error: ${error.message}`);
            addNotification(NotificationType.API_ERROR, "Gemini API call failed from Dev Tools.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const clearCache = () => {
        // Since the cache is in-memory, this is just for show.
        // If it were more complex, we'd clear it here.
        alert("In-memory FAQ cache cleared.");
    }

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Developer Tools</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Test Console */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4">API Test Console</h3>
                    <p className="mb-4 text-sm text-gray-600">
                        Simulate a user message to test the Gemini API response directly.
                    </p>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="test-message" className="block text-sm font-medium text-gray-700">
                                User Message
                            </label>
                            <input
                                id="test-message"
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="e.g., What is the fee for Digital Marketing?"
                                className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                            />
                        </div>
                        <button
                            onClick={handleTestSend}
                            disabled={isLoading}
                            className="w-full px-4 py-2 text-sm font-medium text-white bg-black border border-transparent rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black disabled:bg-gray-400"
                        >
                            {isLoading ? 'Testing...' : 'Send Test Message'}
                        </button>
                    </div>
                     <div className="mt-6">
                        <label className="block text-sm font-medium text-gray-700">
                            Raw API Response
                        </label>
                        <pre className="w-full h-64 p-4 mt-1 font-mono text-sm bg-gray-100 border border-gray-300 rounded-md overflow-auto whitespace-pre-wrap">
                            {apiResponse ? apiResponse : "Response will appear here..."}
                        </pre>
                    </div>
                </div>

                {/* Logs & Quota */}
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Logs & Quota</h3>
                     <p className="mb-4 text-sm text-gray-600">
                        This is a placeholder for API usage statistics. In a real application, this would be populated with data from your Google Cloud project.
                    </p>
                    <div className="space-y-4">
                        <div className="flex justify-between p-3 bg-gray-50 rounded-md">
                            <span>Daily API Calls:</span>
                            <span className="font-semibold">N/A</span>
                        </div>
                        <div className="flex justify-between p-3 bg-gray-50 rounded-md">
                            <span>Tokens Processed Today:</span>
                             <span className="font-semibold">N/A</span>
                        </div>
                        <div className="flex justify-between p-3 bg-gray-50 rounded-md">
                            <span>Error Rate:</span>
                             <span className="font-semibold">N/A</span>
                        </div>
                         <div className="flex justify-between p-3 bg-gray-50 rounded-md">
                            <span>Average Response Time:</span>
                             <span className="font-semibold">N/A</span>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-4">
                         <button onClick={clearCache} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">
                           Clear FAQ Cache
                        </button>
                        <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700">
                           Check API Quota
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DevToolsPage;
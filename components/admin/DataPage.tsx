

import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { NotificationType } from '../../types';

const DataPage: React.FC = () => {
    const { academyData, setAcademyData, addNotification } = useAppContext();
    const [jsonData, setJsonData] = useState(JSON.stringify(academyData, null, 2));
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSave = () => {
        try {
            const parsedData = JSON.parse(jsonData);
            setAcademyData(parsedData);
            setError(null);
            setSuccess('Knowledge base updated successfully!');
            addNotification(NotificationType.DATA_UPDATED, "The knowledge base has been updated.");
            setTimeout(() => setSuccess(null), 3000);
        } catch (e) {
            setError('Invalid JSON format. Please check the syntax.');
            setSuccess(null);
        }
    };

    const handleReset = () => {
        setJsonData(JSON.stringify(academyData, null, 2));
        setError(null);
        setSuccess(null);
    }

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Custom Data Management</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <p className="mb-4 text-gray-600">
                    Edit the JSON data below to update the chatbot's knowledge base. This data is used to provide accurate, academy-specific answers.
                </p>
                
                <textarea
                    value={jsonData}
                    onChange={(e) => setJsonData(e.target.value)}
                    className="w-full h-96 p-4 font-mono text-sm bg-gray-50 border border-gray-300 rounded-md focus:ring-black focus:border-black"
                    spellCheck="false"
                />

                {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
                {success && <p className="mt-2 text-sm text-green-500">{success}</p>}

                <div className="flex justify-end gap-4 mt-4">
                    <button
                        onClick={handleReset}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                    >
                        Reset Changes
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-black border border-transparent rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                    >
                        Save Knowledge Base
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DataPage;
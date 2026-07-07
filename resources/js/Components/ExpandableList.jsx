import React, { useState } from 'react';

export default function ExpandableList({ data, limit = 10, renderList }) {
    const [isExpanded, setIsExpanded] = useState(false);
    
    if (!data || data.length <= limit) {
        return (
            <div className="overflow-x-auto">
                {renderList(data)}
            </div>
        );
    }
    
    const visibleData = isExpanded ? data : data.slice(0, limit);
    
    return (
        <div className="flex flex-col w-full">
            <div className={`transition-all duration-300 ${isExpanded ? 'max-h-[60vh] overflow-y-auto overflow-x-auto pr-2' : 'overflow-x-auto'}`}>
                {renderList(visibleData)}
            </div>
            
            <div className="mt-4 flex justify-center pt-3">
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-xs font-black px-5 py-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 transition-colors shadow-sm flex items-center gap-2"
                >
                    {isExpanded ? (
                        <>Voir moins <span className="text-[10px]">⬆️</span></>
                    ) : (
                        <>Voir plus <span className="text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">{data.length - limit} autres</span> <span className="text-[10px]">⬇️</span></>
                    )}
                </button>
            </div>
        </div>
    );
}

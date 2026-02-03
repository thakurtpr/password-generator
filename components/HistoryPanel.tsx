import React from 'react';
import { PasswordHistoryItem } from '../types';

interface Props {
  history: PasswordHistoryItem[];
  onSelect: (password: string) => void;
  onClear: () => void;
}

const HistoryPanel: React.FC<Props> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-800 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Recent History</h3>
        <button onClick={onClear} className="text-xs text-brand-danger hover:underline">Clear</button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
        {history.map((item) => (
          <div 
            key={item.id} 
            onClick={() => onSelect(item.value)}
            className="group flex justify-between items-center bg-gray-900/50 p-3 rounded-lg border border-gray-800 hover:border-brand-accent/50 cursor-pointer transition-colors"
          >
            <div className="flex flex-col overflow-hidden">
               <code className="text-sm font-mono text-gray-300 truncate">{item.value}</code>
               <span className="text-[10px] text-gray-500 flex items-center gap-2">
                  <span>{item.source}</span>
                  <span>•</span>
                  <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
               </span>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPanel;

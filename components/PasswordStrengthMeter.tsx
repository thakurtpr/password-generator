import React from 'react';
import { getStrengthLabel } from '../utils/passwordUtils';

interface Props {
  score: number;
}

const PasswordStrengthMeter: React.FC<Props> = ({ score }) => {
  const { label, color } = getStrengthLabel(score);

  return (
    <div className="w-full mt-4">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Security Level</span>
        <span className={`text-sm font-bold ${color}`}>{label}</span>
      </div>
      <div className="flex gap-1 h-2">
        {[1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={`flex-1 rounded-sm transition-all duration-300 ${
              score >= level 
                ? (score < 2 ? 'bg-brand-danger' : score < 3 ? 'bg-brand-warning' : score < 4 ? 'bg-brand-accent' : 'bg-brand-success') 
                : 'bg-gray-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default PasswordStrengthMeter;

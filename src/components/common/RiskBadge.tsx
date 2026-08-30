import React from 'react';
import { RiskLevel } from '../../types/inventory';

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  score,
  showScore = false,
  size = 'md'
}) => {
  const styles: Record<RiskLevel, { bg: string; text: string; border: string; dot: string; label: string }> = {
    CRITICAL: {
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-200',
      dot: 'bg-red-500',
      label: 'CRITICAL'
    },
    HIGH: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      dot: 'bg-amber-500',
      label: 'HIGH RISK'
    },
    MEDIUM: {
      bg: 'bg-yellow-50',
      text: 'text-yellow-800',
      border: 'border-yellow-200',
      dot: 'bg-yellow-500',
      label: 'MEDIUM'
    },
    LOW: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      dot: 'bg-emerald-500',
      label: 'LOW RISK'
    }
  };

  const current = styles[level] || styles.LOW;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-semibold rounded-md',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-bold rounded-lg',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold rounded-xl'
  };

  return (
    <span
      className={`inline-flex items-center border ${current.bg} ${current.text} ${current.border} ${sizeClasses[size]} tracking-tight`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot} ${level === 'CRITICAL' ? 'animate-pulse' : ''}`} />
      <span>{current.label}</span>
      {showScore && score !== undefined && (
        <span className="opacity-75 font-mono text-[11px] ml-0.5">({score} pts)</span>
      )}
    </span>
  );
};
import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface CopyableCredentialProps {
  value: string;
  className?: string;
}

export const CopyableCredential: React.FC<CopyableCredentialProps> = ({ value, className }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent any parent handlers from being called
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span
      onClick={handleCopy}
      className={cn(
        "font-mono cursor-pointer hover:underline",
        copied ? "text-green-500" : "text-blue-600",
        className
      )}
    >
      {copied ? 'Copied!' : value}
    </span>
  );
};
import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Reusable Loading State
 * @param {Object} props
 * @param {string} [props.message] - Loading message
 */
export function LoadingState({ message = 'Loading details...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 space-y-3">
      <div className="w-12 h-12 rounded-full bg-kisan-green-50 flex items-center justify-center text-kisan-green-700">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
      <p className="text-sm font-medium text-stone-600">{message}</p>
    </div>
  );
}

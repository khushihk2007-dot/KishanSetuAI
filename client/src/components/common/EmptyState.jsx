import React from 'react';

/**
 * Reusable Empty State component for honest data representation
 * @param {Object} props
 * @param {React.ElementType} props.icon - Lucide icon component
 * @param {string} props.title - Empty state title
 * @param {string} props.description - Friendly explanation
 * @param {React.ReactNode} [props.action] - Optional action button
 * @param {string} [props.hint] - Optional small badge or notice
 */
export function EmptyState({ icon: Icon, title, description, action, hint }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-8 sm:p-12 text-center">
      <div className="max-w-md mx-auto space-y-4">
        {Icon && (
          <div className="w-14 h-14 rounded-2xl bg-stone-100 text-stone-600 flex items-center justify-center mx-auto shadow-inner">
            <Icon className="w-7 h-7 text-stone-500" />
          </div>
        )}

        <div className="space-y-1.5">
          <h3 className="text-lg font-bold text-stone-800 tracking-tight">{title}</h3>
          <p className="text-sm text-stone-500 leading-relaxed">{description}</p>
        </div>

        {hint && (
          <div className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-600 border border-stone-200">
            {hint}
          </div>
        )}

        {action && <div className="pt-2">{action}</div>}
      </div>
    </div>
  );
}

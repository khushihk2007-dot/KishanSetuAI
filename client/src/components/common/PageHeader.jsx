import React from 'react';

/**
 * Reusable Page Header component
 * @param {Object} props
 * @param {string} props.title - Page title
 * @param {string} [props.subtitle] - Explanatory subtitle
 * @param {React.ReactNode} [props.badge] - Optional badge or status chip
 * @param {React.ReactNode} [props.action] - Optional right-aligned action button
 * @param {React.ElementType} [props.icon] - Optional Lucide icon component
 */
export function PageHeader({ title, subtitle, badge, action, icon: Icon }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-stone-200/60">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-9 h-9 rounded-lg bg-kisan-green-100/80 text-kisan-green-800 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {title}
          </h1>
          {badge && <div className="ml-1">{badge}</div>}
        </div>
        {subtitle && (
          <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}

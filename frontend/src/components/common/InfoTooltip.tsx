import { useId, useState } from 'react';

interface InfoTooltipProps {
  /** Plain-language explanation shown in the hover/focus popup. */
  text: string;
}

/**
 * Small "?" affordance for jargon-busting hover copy (e.g. "what is SPF?").
 * Tremor v3 has no built-in generic tooltip, so this is a minimal accessible
 * implementation: hoverable/focusable, dismissable, positioned via CSS.
 */
export function InfoTooltip({ text }: InfoTooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span className="relative inline-flex">
      {/* span, not <button> — this is often nested inside other clickable
          elements (accordion headers, table rows), where a real <button>
          would produce invalid nested-interactive-content HTML. */}
      <span
        role="button"
        tabIndex={0}
        aria-describedby={tooltipId}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-gray-300 text-[10px] font-semibold text-gray-500 hover:border-gray-400 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
      >
        ?
      </span>
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg bg-gray-900 px-3 py-2 text-xs leading-snug text-white shadow-lg"
        >
          {text}
        </span>
      )}
    </span>
  );
}

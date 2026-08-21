import { useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface InfoTooltipProps {
  /** Plain-language explanation shown in the hover/focus popup. */
  text: string;
}

const TOOLTIP_WIDTH = 224; // matches w-56
const VIEWPORT_MARGIN = 8;

/**
 * Small "?" affordance for jargon-busting hover copy (e.g. "what is SPF?").
 * Tremor v3 has no built-in generic tooltip, so this is a minimal accessible
 * implementation: hoverable/focusable, dismissable, positioned via CSS.
 *
 * Rendered through a portal with a viewport-clamped position instead of a
 * simple `absolute` + `left-1/2` popup — the latter gets silently clipped
 * when the trigger sits near the edge of a scrollable ancestor (e.g. a
 * horizontally-scrolling table), cutting text off on both sides.
 */
export function InfoTooltip({ text }: InfoTooltipProps) {
  const [position, setPosition] = useState<{ top: number; left: number; placement: 'top' | 'bottom' } | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipId = useId();

  function updatePosition() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const idealLeft = rect.left + rect.width / 2 - TOOLTIP_WIDTH / 2;
    const left = Math.min(
      Math.max(idealLeft, VIEWPORT_MARGIN),
      window.innerWidth - TOOLTIP_WIDTH - VIEWPORT_MARGIN,
    );
    const placement = rect.top > 90 ? 'top' : 'bottom';
    const top = placement === 'top' ? rect.top - 8 : rect.bottom + 8;

    setPosition({ top, left, placement });
  }

  function show() {
    updatePosition();
  }

  function hide() {
    setPosition(null);
  }

  return (
    <span className="relative inline-flex">
      {/* span, not <button> — this is often nested inside other clickable
          elements (accordion headers, table rows), where a real <button>
          would produce invalid nested-interactive-content HTML. */}
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-describedby={tooltipId}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full border border-gray-300 text-[10px] font-semibold text-gray-500 hover:border-gray-400 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:border-dark-tremor-border dark:text-dark-tremor-content-subtle dark:hover:text-dark-tremor-content-strong"
      >
        ?
      </span>
      {position &&
        createPortal(
          <span
            id={tooltipId}
            role="tooltip"
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              width: TOOLTIP_WIDTH,
              transform: position.placement === 'top' ? 'translateY(-100%)' : undefined,
            }}
            className="z-50 rounded-lg bg-gray-900 px-3 py-2 text-xs leading-snug text-white shadow-lg"
          >
            {text}
          </span>,
          document.body,
        )}
    </span>
  );
}

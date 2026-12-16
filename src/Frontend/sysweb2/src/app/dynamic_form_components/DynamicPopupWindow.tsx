"use client";

import { ReactNode, useRef, useState } from "react";
import { useLocale } from "next-intl";
import LangUtil from "@/utils/lang/LangUtil";

type DynamicPopupWindowProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClassName?: string;
  closeLabel?: string;
  closeDisabled?: boolean;
};

export default function DynamicPopupWindow({
  title,
  onClose,
  children,
  maxWidthClassName = "max-w-5xl",
  closeLabel = "Close",
  closeDisabled = false,
}: Readonly<DynamicPopupWindowProps>) {
  const locale = useLocale();
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ pointerX: number; pointerY: number; baseX: number; baseY: number } | null>(null);
  const translatedTitle = LangUtil.getText(title, locale) || title;
  const translatedCloseLabel = LangUtil.getText(closeLabel, locale) || closeLabel;

  function handleHeaderPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const target = event.target;
    if (target instanceof HTMLElement && target.closest("button")) {
      return;
    }

    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      baseX: dragOffset.x,
      baseY: dragOffset.y,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleHeaderPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current) {
      return;
    }

    const nextX = dragStartRef.current.baseX + (event.clientX - dragStartRef.current.pointerX);
    const nextY = dragStartRef.current.baseY + (event.clientY - dragStartRef.current.pointerY);
    setDragOffset({ x: nextX, y: nextY });
  }

  function handleHeaderPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragStartRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="fixed inset-y-0 left-0 right-0 z-40 flex items-start justify-center bg-black/40 px-2 pb-4 pt-2 md:left-[var(--sidebar-offset,0px)]">
      <div
        className={`flex max-h-[calc(100vh-0.75rem)] w-[98%] ${maxWidthClassName} max-w-none flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl`}
        style={{ transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` }}
      >
        <div
          className="sticky top-0 z-10 flex cursor-move select-none items-center justify-between border-b border-sky-200/70 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 px-4 py-3 text-white shadow-[0_8px_20px_-12px_rgba(2,132,199,0.75)]"
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onPointerCancel={handleHeaderPointerUp}
        >
          <h3 className="text-lg font-semibold tracking-tight text-white drop-shadow-sm">{translatedTitle}</h3>
          <button
            type="button"
            className="rounded-md border border-white/50 bg-white/15 px-3 py-1 text-sm font-medium text-white transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={onClose}
            disabled={closeDisabled}
          >
            {translatedCloseLabel}
          </button>
        </div>

        <div className="overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

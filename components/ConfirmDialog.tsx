"use client";

import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";

interface Props {
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Themed confirmation used for every destructive action */
export default function ConfirmDialog({
  message,
  confirmLabel,
  cancelLabel,
  danger = true,
  onConfirm,
  onClose,
}: Props) {
  const { t } = useI18n();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter") onConfirm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onConfirm]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="confirm-box" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <p className="confirm-msg">{message}</p>
        <div className="confirm-actions">
          <button className="btn ghost" onClick={onClose}>{cancelLabel ?? t.common.cancel}</button>
          <button className={danger ? "btn danger-solid" : "btn primary"} onClick={onConfirm} autoFocus>
            {confirmLabel ?? t.common.delete}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import VideoFields, { type Draft } from "./VideoFields";
import { CloseIcon } from "./icons";

interface Props {
  initial: Draft;
  title: string;
  submitLabel: string;
  onSubmit: (draft: Draft) => void;
  onClose: () => void;
  /** details mode: the production dates are editable too */
  details: boolean;
}

export default function EditModal({ initial, title, submitLabel, onSubmit, onClose, details }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<Draft>(initial);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    if (!draft.name.trim()) return;
    onSubmit(draft);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal edit-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {title}
          <button className="icon-btn" aria-label={t.common.close} onClick={onClose}><CloseIcon /></button>
        </h3>
        <VideoFields value={draft} onChange={setDraft} details={details} />
        <div className="footer">
          <button className="btn ghost" onClick={onClose}>{t.common.cancel}</button>
          <button className="btn primary" onClick={submit} disabled={!draft.name.trim()}>
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

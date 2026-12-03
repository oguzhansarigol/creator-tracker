"use client";

import { useEffect } from "react";
import type { Video } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import FolderBrowser from "./FolderBrowser";
import { CloseIcon } from "./icons";

interface Props {
  video: Video;
  onChange: (folder: string | undefined) => void;
  onClose: () => void;
}

/** Links one video to a folder on this computer and browses it */
export default function FolderModal({ video, onChange, onClose }: Props) {
  const { t } = useI18n();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <span className="folder-title">{video.name || t.common.untitled}</span>
          <button className="icon-btn" aria-label={t.common.close} onClick={onClose}><CloseIcon /></button>
        </h3>
        <FolderBrowser
          handleKey={video.id}
          folderName={video.folder}
          emptyText={t.folder.videoEmpty}
          onChange={onChange}
        />
      </div>
    </div>
  );
}

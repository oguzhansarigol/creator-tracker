"use client";

import { useMemo } from "react";
import type { Video } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import FolderBrowser from "./FolderBrowser";

interface Props {
  videos: Video[];
}

/** Browses one root folder (e.g. where you keep raw recordings); desktop Chrome / Edge only */
export default function RecordingsTab({ videos }: Props) {
  const { t } = useI18n();

  // folders linked to a video in the list (Video.folder holds only the name, so match by name)
  const linked = useMemo(
    () => new Map<string, string>(videos.filter((v) => v.folder).map((v) => [v.folder!, v.name || t.common.untitled])),
    [videos, t],
  );

  return (
    <div className="records">
      <p className="records-intro">{t.recordings.intro}</p>
      <FolderBrowser
        handleKey="__recordings"
        startIn="desktop"
        emptyText={t.recordings.empty}
        linked={linked}
        keepRoot
      />
    </div>
  );
}

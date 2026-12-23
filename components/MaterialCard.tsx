"use client";

import Image from "next/image";
import { getWorksheetFiles } from "@/lib/worksheet-utils";
import { createDownloadFileName, downloadPublicFile } from "@/lib/download-utils";
import { useEffect, useState } from "react";
import type { PptMaterial, SiteSettings } from "@/lib/types";

type BoardSettings = Omit<SiteSettings, "id" | "created_at" | "updated_at">;

type Props = {
  material: PptMaterial;
  settings: BoardSettings;
  imagePriority?: boolean;
  onClick: () => void;
  onDownload: () => void;
};

export default function MaterialCard({ material, settings, imagePriority = false, onClick, onDownload }: Props) {
  const worksheets = getWorksheetFiles(material);
  const [showWorksheets, setShowWorksheets] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  async function downloadWorksheet(index: number) {
    if (downloading) return;
    setDownloading(true);
    setDownloadError("");
    const file = worksheets[index];
    try {
      await downloadPublicFile(file.url, createDownloadFileName(file.fileName, file.url, "pdf"));
    } catch { setDownloadError("활동지를 다운로드하지 못했습니다. 다시 시도해주세요."); }
    finally { setDownloading(false); }
  }
  const [thumbnailState, setThumbnailState] = useState<"loading" | "loaded" | "error">(
    material.thumbnail_url ? "loading" : "error"
  );

  useEffect(() => {
    setThumbnailState(material.thumbnail_url ? "loading" : "error");
  }, [material.thumbnail_url]);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      className="flex h-full min-h-0 shrink-0 flex-col overflow-hidden border text-left transition hover:-translate-y-0.5"
      style={{
        backgroundColor: settings.card_background_color,
        borderColor: settings.card_border_color,
        borderRadius: settings.card_radius,
        boxShadow: settings.use_card_shadow ? "0 8px 24px rgba(15, 23, 42, 0.10)" : "none"
      }}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
        {material.thumbnail_url && thumbnailState !== "error" ? (
          <Image
            key={material.thumbnail_url}
            src={material.thumbnail_url}
            alt={`${material.title} 썸네일`}
            fill
            sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc(50vw - 32px), (max-width: 1279px) calc(33vw - 32px), 304px"
            quality={72}
            priority={imagePriority}
            onLoad={() => setThumbnailState("loaded")}
            onError={() => setThumbnailState("error")}
            className={`object-cover transition-opacity duration-200 ${thumbnailState === "loaded" ? "opacity-100" : "opacity-0"}`}
          />
        ) : null}
        {thumbnailState !== "loaded" ? (
          <div className="absolute inset-0 flex items-center justify-center px-3 text-center text-sm font-semibold text-gray-500 sm:text-base">
            {thumbnailState === "loading" ? "대표 이미지 불러오는 중..." : "썸네일 없음"}
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3">
        <div>
          <h3 className="line-clamp-2 min-h-11 break-keep text-base font-extrabold leading-snug sm:min-h-12 sm:text-lg">{material.title}</h3>
          {material.description ? <p className="mt-0.5 line-clamp-2 break-keep text-sm leading-5 opacity-70 sm:text-base sm:leading-5">{material.description}</p> : null}
        </div>
        {material.tags?.length ? (
          <div className="flex h-8 flex-wrap gap-1.5 overflow-hidden">
            {material.tags.map((tag) => (
              <span key={tag} className="h-fit rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 sm:px-2.5 sm:text-sm">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        <div className="mt-auto flex min-h-10 flex-row flex-wrap items-end justify-end gap-2 text-sm sm:min-h-11">
          {worksheets.length > 0 && <button type="button" disabled={downloading}
            aria-expanded={worksheets.length > 1 ? showWorksheets : undefined}
            onClick={event => { event.stopPropagation(); if (worksheets.length === 1) void downloadWorksheet(0); else setShowWorksheets(value => !value); }}
            className="mr-auto rounded-md border border-gray-300 bg-white px-2 py-2 text-sm font-bold text-gray-700 disabled:opacity-50">
            {downloading ? "다운로드 중..." : "활동지 다운로드"}
          </button>}
          {material.is_downloadable && material.file_url ? (
            <a
              href={material.file_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                event.stopPropagation();
                onDownload();
              }}
              className="w-fit shrink-0 rounded-md px-2 py-2 text-sm font-bold text-white"
              style={{ backgroundColor: settings.button_color }}
            >
              PPT 다운로드
            </a>
          ) : null}
        </div>
        {showWorksheets && worksheets.length > 1 && <div className="flex flex-col gap-1 border-t pt-2">
          {worksheets.map((file, index) => <button key={`${file.url}-${index}`} type="button" disabled={downloading}
            className="break-all rounded px-2 py-2 text-left text-sm underline hover:bg-gray-100 disabled:opacity-50"
            onClick={event => { event.stopPropagation(); void downloadWorksheet(index); }}>{file.fileName}</button>)}
        </div>}
        {downloadError && <p role="alert" className="text-sm text-red-700">{downloadError}</p>}
      </div>
    </article>
  );
}


"use client";

import { type ChangeEvent, useRef, useState } from "react";

type DynamicFileUploadProps = {
  name: string;
  label: string;
  value?: string;
  hidden?: boolean;
  accept?: string;
  onChange: (value: string) => void;
};

type SelectedFileInfo = {
  name: string;
  size: number;
  type: string;
};

export default function DynamicFileUpload({
  name,
  label,
  value,
  hidden,
  accept,
  onChange,
}: Readonly<DynamicFileUploadProps>) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFileInfo | null>(null);

  if (hidden) {
    return null;
  }

  function selectFile() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      onChange("");
      return;
    }

    setSelectedFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? result.split(",")[1] ?? "" : result;
      onChange(base64);
    };
    reader.onerror = () => onChange("");
    reader.readAsDataURL(file);
  }

  function handleDownloadFile() {
    const base64 = (value ?? "").trim();
    if (!base64) {
      return;
    }

    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i += 1) {
      byteNumbers[i] = byteCharacters.codePointAt(i) ?? 0;
    }

    const byteArray = new Uint8Array(byteNumbers);
    const fileType = selectedFile?.type || "application/octet-stream";
    const blob = new Blob([byteArray], { type: fileType });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = selectedFile?.name || `${name}.bin`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const hasAttachedFile = ((value ?? "").trim().length > 0);

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={selectFile}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Select File
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        {hasAttachedFile && (
          <button
            type="button"
            onClick={handleDownloadFile}
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
          >
            Download File
          </button>
        )}
      </div>

      {selectedFile && (
        <div className="rounded-md border border-zinc-200 bg-zinc-50 p-2 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-200">
          <p>Name: {selectedFile.name}</p>
          <p>Type: {selectedFile.type || "unknown"}</p>
          <p>Size: {selectedFile.size.toLocaleString()} bytes</p>
        </div>
      )}

      <input type="hidden" name={name} value={value ?? ""} />
    </div>
  );
}
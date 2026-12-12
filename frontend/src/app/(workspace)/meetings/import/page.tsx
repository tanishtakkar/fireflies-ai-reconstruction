"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  FileCode2,
  FileText,
} from "lucide-react";
import { useImportTranscript } from "@/hooks/useMeetingsApi";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { ApiClientError } from "@/lib/api-client";
import type { ImportTranscriptOut } from "@/lib/types";

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `imp_${crypto.randomUUID()}`;
  }
  return `imp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export default function MeetingImportPage() {
  const router = useRouter();
  const { completeOnboardingReward } = useWorkspace();
  const importMutation = useImportTranscript();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<"file" | "paste">("file");
  const [format, setFormat] = useState<"vtt" | "txt" | "json">("vtt");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [rawContent, setRawContent] = useState("");
  const [dragging, setDragging] = useState(false);

  // Stable Idempotency-Key per logical payload (initialized client-side to avoid SSR hydration mismatch)
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  useEffect(() => {
    setIdempotencyKey(newIdempotencyKey());
  }, []);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ImportTranscriptOut | null>(null);

  const applySelectedFile = (picked: File) => {
    setFile(picked);
    setErrorMsg(null);
    setResult(null);
    setIdempotencyKey(newIdempotencyKey());

    const lower = picked.name.toLowerCase();
    if (lower.endsWith(".vtt")) setFormat("vtt");
    else if (lower.endsWith(".json")) setFormat("json");
    else if (lower.endsWith(".txt")) setFormat("txt");

    if (!title.trim()) {
      setTitle(picked.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) {
      setMode("file");
      applySelectedFile(dropped);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (mode === "file" && !file) {
      setErrorMsg("Please select or drop a .vtt, .txt, or .json transcript file.");
      return;
    }
    if (mode === "paste" && !rawContent.trim()) {
      setErrorMsg("Please paste transcript content before importing.");
      return;
    }

    try {
      const res = await importMutation.mutateAsync({
        file: mode === "file" ? (file ?? undefined) : undefined,
        rawContent: mode === "paste" ? rawContent : undefined,
        format,
        title: title.trim() || undefined,
        platform: "upload",
        idempotencyKey,
      });
      completeOnboardingReward("first_meeting", {
        status: "completed",
        detail: `Imported meeting transcript (${res.meeting_id})`,
      });
      setResult(res);
      window.setTimeout(() => {
        router.push(`/meetings/${res.meeting_id}`);
      }, 900);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : "Transcript import failed.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <Link
        href="/meetings"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A0A0A0] hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Meetings Library
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
        Import Transcript
      </h1>
      <p className="mt-1 text-sm text-[#A0A0A0]">
        Upload or paste a TXT, WebVTT, or JSON transcript to create a persisted meeting with FTS5
        search and a local extractive summary.
      </p>

      {/* Mandatory Public Demo Safety Notice */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <div>
          <div className="font-semibold">Shared Demonstration Workspace Warning</div>
          <p className="mt-0.5 leading-relaxed text-amber-200/85">
            This is a shared demonstration workspace. Do not upload confidential or sensitive
            recordings or transcripts.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        {/* Format Picker */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: "vtt" as const, label: "WebVTT (.vtt)", desc: "Speakers + ms timing", icon: FileCode2 },
            { id: "txt" as const, label: "Plain Text (.txt)", desc: "Speaker lines", icon: FileText },
            { id: "json" as const, label: "JSON (.json)", desc: "Structured segments", icon: FileCode2 },
          ].map((fmt) => {
            const Icon = fmt.icon;
            const active = format === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => {
                  setFormat(fmt.id);
                  setIdempotencyKey(newIdempotencyKey());
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-violet-500/60 bg-violet-500/15 text-white"
                    : "border-[#252525] bg-[#161616] text-[#A0A0A0] hover:border-[#343434]"
                }`}
              >
                <Icon className="h-4 w-4 text-violet-400" />
                <div className="mt-2 text-xs font-semibold text-white">{fmt.label}</div>
                <div className="text-[11px] text-[#A0A0A0]">{fmt.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Title & Input Mode Tabs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="import-title" className="block text-xs font-medium text-[#D4D4D4]">
              Meeting Title (optional)
            </label>
            <input
              id="import-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Auto-derived from filename if blank"
              className="mt-1.5 w-full rounded-lg border border-[#262626] bg-[#161616] px-3 py-2 text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => setMode("file")}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                mode === "file"
                  ? "border-violet-500 bg-violet-500/20 text-white"
                  : "border-[#262626] bg-[#161616] text-[#A0A0A0]"
              }`}
            >
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setMode("paste")}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                mode === "paste"
                  ? "border-violet-500 bg-violet-500/20 text-white"
                  : "border-[#262626] bg-[#161616] text-[#A0A0A0]"
              }`}
            >
              Paste Text
            </button>
          </div>
        </div>

        {/* File Dropzone or Paste Textarea */}
        {mode === "file" ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
            className={`cursor-pointer rounded-2xl border border-dashed p-10 text-center transition-colors ${
              dragging
                ? "border-violet-400 bg-violet-500/15"
                : "border-[#303030] bg-[#141414] hover:border-violet-500/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".vtt,.txt,.json,text/vtt,text/plain,application/json"
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (picked) applySelectedFile(picked);
              }}
            />
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <CloudUpload className="h-6 w-6" />
            </div>
            <div className="mt-3 text-sm font-semibold text-white">
              {file ? file.name : "Drop a .vtt, .txt, or .json file here, or click to browse"}
            </div>
            <p className="mt-1 text-xs text-[#A0A0A0]">
              {file
                ? `${(file.size / 1024).toFixed(1)} KB · Ready to import`
                : "Maximum file size: 5 MB · UTF-8 encoded"}
            </p>
          </div>
        ) : (
          <div>
            <label htmlFor="paste-transcript" className="block text-xs font-medium text-[#D4D4D4]">
              Paste {format.toUpperCase()} Content
            </label>
            <textarea
              id="paste-transcript"
              rows={8}
              value={rawContent}
              onChange={(e) => {
                setRawContent(e.target.value);
                setIdempotencyKey(newIdempotencyKey());
              }}
              placeholder={
                format === "vtt"
                  ? "WEBVTT\n\n00:00:00.000 --> 00:00:05.000\n<v Alice>Welcome to our sprint review.</v>"
                  : format === "json"
                    ? '{"segments": [{"speaker": "Alice", "start_ms": 0, "end_ms": 5000, "text": "Welcome!"}]}'
                    : "Alice: Welcome to the sync.\nBob: Let's review our action items."
              }
              className="mt-1.5 w-full rounded-xl border border-[#262626] bg-[#141414] p-3.5 font-mono text-xs text-white placeholder-[#707070] focus:border-violet-500 focus:outline-none"
            />
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>
                Imported &ldquo;{result.title}&rdquo; ({result.segment_count} segments)
                {result.idempotent_replay ? " — Idempotent Replay" : ""}
              </span>
            </div>
            {!result.has_source_timestamps && (
              <p className="mt-1 text-amber-300">
                No source timestamps available. Reading mode enabled without simulated seek.
              </p>
            )}
            <p className="mt-1 text-emerald-300/80">Redirecting to Meeting Detail...</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] text-[#707070]">
            Idempotency-Key: {idempotencyKey}
          </span>
          <button
            type="submit"
            disabled={importMutation.isPending}
            className="rounded-lg bg-[#7045EA] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6237DC] disabled:opacity-50"
          >
            {importMutation.isPending ? "Importing & Indexing..." : "Import Transcript"}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Upload, ImagePlus, CheckCircle2, AlertCircle, X } from "lucide-react";
import { uploadImageToImgBB } from "@/lib/imgbb";

export default function AddMenuImageUploader({
  imageUrl,
  onUploaded,
  required = true,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(imageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    setStatus(null);

    if (!file) return;

    setSelectedFile(file);
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    setUploading(true);
    try {
      const uploadedUrl = await uploadImageToImgBB(file);
      setPreviewUrl(uploadedUrl);
      onUploaded?.(uploadedUrl);
      setStatus({
        type: "success",
        message: "Image uploaded to ImgBB successfully.",
      });
    } catch (err) {
      onUploaded?.("");
      setStatus({
        type: "error",
        message: err?.message || "Image upload failed.",
      });
    } finally {
      setUploading(false);
    }
  }

  function handleClear() {
    setSelectedFile(null);
    setPreviewUrl("");
    setStatus(null);
    onUploaded?.("");
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
          Item Image {required ? "*" : "(Optional)"}
        </label>
        {previewUrl && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 px-4 py-6 text-center transition hover:border-red-400 hover:bg-red-50/30">
        <Upload className="h-6 w-6 text-red-600" />
        <span className="mt-2 text-sm font-bold text-stone-800">
          {uploading
            ? "Uploading to ImgBB..."
            : selectedFile
              ? selectedFile.name
              : "Click to choose a pizza image file"}
        </span>
        <span className="mt-1 text-xs text-stone-500">
          PNG, JPG, or WEBP up to 5MB
        </span>
        <input
          type="file"
          accept="image/*"
          required={required && !imageUrl}
          disabled={uploading}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {previewUrl && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5">
          <img
            src={previewUrl}
            alt="Menu preview"
            className="h-16 w-20 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="inline-flex items-center gap-1 text-xs font-bold text-stone-800">
              <ImagePlus className="h-3.5 w-3.5 text-amber-600" />
              <span>Preview Ready</span>
            </p>
            <p className="truncate text-xs text-stone-500">
              {imageUrl || "Waiting for upload completion..."}
            </p>
          </div>
        </div>
      )}

      {status && (
        <div
          className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
            status.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}
    </div>
  );
}
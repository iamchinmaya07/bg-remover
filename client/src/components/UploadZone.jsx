import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import { HiOutlinePhotograph, HiOutlineSparkles, HiOutlineDownload } from "react-icons/hi";

function UploadZone() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResultUrl(null);
    setError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: () => setError('File too large or invalid type. Max 5MB.')
  });

  const handleRemoveBackground = async () => {
    if (!imageFile) return;
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const res = await fetch('https://bg-remover-nek0.onrender.com', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setResultUrl(data.imageUrl);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Blob download — fixes the "opens in new tab" issue
  const handleDownload = async () => {
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'removed-bg.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError('Download failed. Please try again.');
    }
  };

  const handleClear = () => {
    setImageFile(null);
    setPreviewUrl(null);
    setResultUrl(null);
    setError(null);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 transition-colors duration-500 bg-white dark:bg-[#0F172A]">

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Welcome to the Background Remover
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Just drop your image below and get the background removed!
        </p>
      </div>

      {/* ── RESULT VIEW (side by side) ── */}
      {resultUrl ? (
        <div className="w-full max-w-4xl flex flex-col items-center gap-6">
          <div className="w-full grid grid-cols-2 gap-4">

            {/* Original */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Original</span>
              <img
                src={previewUrl}
                alt="Original"
                className="rounded-xl shadow-lg w-full object-contain max-h-72"
              />
            </div>

            {/* Result */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Background removed</span>
              <img
                src={resultUrl}
                alt="Result"
                className="rounded-xl shadow-lg w-full object-contain max-h-72"
                style={{
                  background: 'repeating-conic-gradient(#cbd5e1 0% 25%, white 0% 50%) 0 0 / 16px 16px'
                }}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              <HiOutlineDownload size={20} />
              Download
            </button>
            <button
              onClick={handleClear}
              className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-medium hover:border-red-400 hover:text-red-500 transition-all"
            >
              Try another image
            </button>
          </div>

          {/* Error (download fail) */}
          {error && (
            <div className="px-6 py-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}
        </div>

      ) : (
        // ── UPLOAD VIEW ──
        <>
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`w-full max-w-4xl h-80 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative
              ${isDragActive
                ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'
                : 'border-gray-300 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-white dark:bg-[#1E293B]'
              }`}
          >
            <input {...getInputProps()} />

            {previewUrl ? (
              <div className="relative w-full h-full p-4 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-full rounded-lg shadow-lg"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-indigo-100 dark:bg-indigo-900/30 rounded-full text-indigo-600 dark:text-indigo-400">
                  <HiOutlinePhotograph size={40} />
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-xl font-medium">
                  Drag & drop an image here, or click to select one
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm">
                  PNG, JPG, WEBP up to 5MB
                </p>
              </div>
            )}
          </div>

          {/* File info */}
          {imageFile && (
            <div className="mt-3 text-sm text-gray-400 dark:text-gray-500">
              {imageFile.name} · {formatSize(imageFile.size)}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 px-6 py-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          {/* Action buttons */}
          {previewUrl && (
            <div className="mt-10 flex flex-col items-center gap-4">
              <button
                onClick={handleRemoveBackground}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-lg shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <>
                    <HiOutlineSparkles size={22} />
                    Remove Background
                  </>
                )}
              </button>

              <button
                onClick={handleClear}
                className="text-gray-500 hover:text-red-500 text-sm font-medium transition-colors"
              >
                Clear and choose another
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default UploadZone;
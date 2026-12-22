"use client";

import { useState } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);

  const [message, setMessage] = useState("");

  async function upload() {
    if (!file) {
      setMessage("Select a file");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setMessage(
        response.ok
          ? data.message
          : data.error
      );
    } catch {
      setMessage("Upload failed");
    }
  }

  return (
    <main className="p-8">
      <h1>Upload Mission Image</h1>

      <input
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) =>
          setFile(e.target.files?.[0] ?? null)
        }
      />

      <button onClick={upload}>
        Upload
      </button>

      <p>{message}</p>
    </main>
  );
}
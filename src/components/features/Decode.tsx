
import { useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  X,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  FileText,
  Download,
  Copy,
  Check,
  CheckCircle2,
} from "lucide-react";
import { decodeImage } from "../../service/steganography.service";

const Decode = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    if (file.type !== "image/png") {
      alert("Please select a PNG image.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleRemoveImage = () => {
    if (preview) URL.revokeObjectURL(preview);

    setImage(null);
    setPreview(null);
    setResult(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDecode = async () => {
    if (!image || !password.trim()) {
      alert("Please provide a PNG image and password.");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await decodeImage(image, password);

      if (!response.success || typeof response.data?.message !== "string") {
        throw new Error("Invalid response from server.");
      }

      setResult(response.data.message);
    } catch (error) {
      console.error("Decoding error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while decoding the image."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (result === null) return;

    const blob = new Blob([result], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "decoded_message.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopy = async () => {
    if (result === null) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Copy error:", error);
      alert("Failed to copy message.");
    }
  };

  const handleReset = () => {
    handleRemoveImage();
    setPassword("");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
      {/* Image Upload */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Encoded Image</h2>

          <span className="text-xs text-muted-foreground">
            PNG Only
          </span>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleImageChange(e.dataTransfer.files[0]);
          }}
          className="relative flex min-h-[260px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-card transition-colors hover:border-foreground/40 sm:min-h-[320px]"
        >
          {preview ? (
            <>
              <img
                src={preview}
                alt="Encoded image"
                className="absolute inset-0 h-full w-full object-contain p-3"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveImage();
                }}
                className="absolute right-4 top-4 z-10 flex size-8 items-center justify-center rounded-lg border border-border bg-background/90 text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                <ImagePlus size={22} strokeWidth={1.5} />
              </div>

              <div>
                <p className="text-sm font-medium">
                  Drop your PNG image here
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  or click to browse files
                </p>
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Upload size={13} />
                <span>Upload image</span>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png"
            className="hidden"
            onChange={(e) => handleImageChange(e.target.files?.[0])}
          />
        </div>

        {image && (
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="truncate text-muted-foreground">
              {image.name}
            </span>

            <span className="shrink-0 text-muted-foreground">
              {(image.size / 1024 / 1024).toFixed(2)} MB
            </span>
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Select the PNG image generated by Encode.
        </p>
      </div>

      {/* Decryption */}
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <LockKeyhole size={16} className="text-muted-foreground" />
            <h2 className="text-sm font-medium">Message Decryption</h2>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            Enter the password used to encrypt your message.
          </p>
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="decode-password">
            Decryption Key
          </label>

          <input
            id="decode-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setResult(null);
            }}
            placeholder="Enter your decryption key"
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-foreground"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleDecode}
            disabled={!image || !password.trim() || loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading && <LoaderCircle size={16} className="animate-spin" />}
            {loading ? "Processing..." : "Decode Image"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-muted"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

        {/* Decoded Message */}
        {result !== null && (
          <div className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                  <FileText size={17} />
                </div>

                <div>
                  <h3 className="text-sm font-medium">
                    Decoded Message
                  </h3>

                  <p className="text-xs text-muted-foreground">
                    Message successfully extracted
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle2 size={14} />
                Success
              </span>
            </div>

            {/* Message Output */}
            <div className="min-h-28 max-h-64 overflow-y-auto rounded-lg border border-border bg-background p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {result || (
                  <span className="italic text-muted-foreground">
                    The decoded message is empty.
                  </span>
                )}
              </p>
            </div>

            {/* Copy and Download */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied!" : "Copy Message"}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Download size={16} />
                Download as TXT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Decode;

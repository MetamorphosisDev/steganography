
import { useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  X,
  LoaderCircle,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";
import { encodeImage } from "../../service/steganography.service";

const Encode = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (file?: File) => {
    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      alert("Please select a PNG or JPEG image.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (preview) URL.revokeObjectURL(preview);

    setImage(null);
    setPreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEncode = async () => {
    if (!image || !message.trim() || !password.trim()) {
      alert("Please complete all fields.");
      return;
    }

    try {
      setLoading(true);

      const blob = await encodeImage(image, message, password);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "encoded_image.png";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      alert("Image processed successfully!");
    } catch (error) {
      console.error("Encoding error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while encoding the image."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
      {/* Image Upload */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Cover Image</h2>
          <span className="text-xs text-muted-foreground">
            PNG, JPG, JPEG
          </span>
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleImageChange(e.dataTransfer.files[0]);
          }}
          className="relative flex min-h-[320px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-card transition-colors hover:border-foreground/40"
        >
          {preview ? (
            <>
              <img
                src={preview}
                alt="Selected image"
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
                  Drop your image here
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
            accept="image/png,image/jpeg"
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
          Select an image to process.
        </p>
      </div>

      {/* Encoding */}
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <LockKeyhole size={16} className="text-muted-foreground" />
            <h2 className="text-sm font-medium">Message Encryption</h2>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">
            Enter your message and password to encrypt your text.
          </p>
        </div>

        {/* Secret Message */}
        <div className="space-y-2">
          <label htmlFor="encode-message" className="text-sm font-medium">
            Secret Message
          </label>

          <div className="relative">
            <textarea
              id="encode-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              rows={5}
              autoComplete="off"
              spellCheck={false}
              className="w-full resize-none rounded-lg border border-input bg-background px-4 py-3 pr-12 text-sm outline-none transition-colors focus:border-foreground"
              style={{
                WebkitTextSecurity: showMessage ? "none" : "disc",
              } as React.CSSProperties}
            />

            <button
              type="button"
              onClick={() => setShowMessage((prev) => !prev)}
              className="absolute right-0 top-0 flex items-center justify-center p-4 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={showMessage ? "Hide message" : "Show message"}
            >
              {showMessage ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {/* Encryption Password */}
        <div className="space-y-2">
          <label htmlFor="encode-password" className="text-sm font-medium">
            Encryption Password
          </label>

          <div className="relative">
            <input
              id="encode-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="new-password"
              className="w-full rounded-lg border border-input bg-background px-4 py-3 pr-12 text-sm outline-none transition-colors focus:border-foreground"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center justify-center px-4 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {/* Encode Button */}
        <div className="mt-auto">
          <button
            type="button"
            onClick={handleEncode}
            disabled={!image || !message.trim() || !password.trim() || loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading && <LoaderCircle size={16} className="animate-spin" />}
            {loading ? "Processing..." : "Encode Message"}
          </button>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Your processed image will be downloaded in PNG format.
        </p>
      </div>
    </div>
  );
};

export default Encode;


import API_URL from "./api";

const validateFile = (file: File, allowedTypes: string[]) => {
  if (!file || file.size === 0) {
    throw new Error("File not available.");
  }

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Unsupported image format.");
  }
};

const getErrorMessage = async (response: Response) => {
  try {
    const result = await response.json();
    return result.detail || "Request failed.";
  } catch {
    return "Request failed. Please try again.";
  }
};

export interface DecodeResponse {
  success: boolean;
  data: {
    message: string;
  };
}

export const encodeImage = async (
  file: File,
  message: string,
  password: string
): Promise<Blob> => {
  validateFile(file, ["image/png", "image/jpeg"]);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("message", message);
  formData.append("password", password);

  const response = await fetch(`${API_URL}/api/encode`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const blob = await response.blob();

  console.log("Response Content-Type:", response.headers.get("content-type"));
  console.log("Blob Type:", blob.type);
  console.log("Blob Size:", blob.size);

  return blob;

};

export const decodeImage = async (
  file: File,
  password: string
): Promise<DecodeResponse> => {
  validateFile(file, ["image/png"]);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("password", password);

  const response = await fetch(`${API_URL}/api/decode`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
};

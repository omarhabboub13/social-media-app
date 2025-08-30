import React, { useState } from "react";

const CLOUD_NAME = "dlzjvnrhe";
const UPLOAD_PRESET = "omar_habboub";

interface CloudinaryUploadProps {
  setImageUrl: (url: string) => void;
}

const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({ setImageUrl }) => {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const uploadImage = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      console.log("Upload result:", data);
      setImageUrl(data.secure_url);
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      <button
        type="button"
        onClick={uploadImage}
        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Upload Photo
      </button>
    </div>
  );
};

export default CloudinaryUpload;

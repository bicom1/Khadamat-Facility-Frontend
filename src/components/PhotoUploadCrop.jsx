import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/heic", "image/heif"];
const MAX_SIZE_MB = 5;

// Builds a cropped JPEG Blob from the source image + crop area (pixels)
const getCroppedBlob = (imageSrc, cropAreaPixels) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = cropAreaPixels.width;
      canvas.height = cropAreaPixels.height;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(
        image,
        cropAreaPixels.x,
        cropAreaPixels.y,
        cropAreaPixels.width,
        cropAreaPixels.height,
        0,
        0,
        cropAreaPixels.width,
        cropAreaPixels.height
      );

      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Crop failed."));
          resolve(blob);
        },
        "image/jpeg",
        0.9
      );
    };
    image.onerror = reject;
    image.src = imageSrc;
  });
};

/**
 * Section 5: photo requirements.
 * - JPEG only (HEIC accepted, converted server-side after upload)
 * - Max 5MB, client-side guidance to compress
 * - Portrait crop step with live preview before submit
 * - Sample good/rejected photo guidance
 *
 * Calls onPhotoReady(File) once the student confirms their crop.
 */
const PhotoUploadCrop = ({ onPhotoReady }) => {
  const [rawSrc, setRawSrc] = useState(null);
  const [error, setError] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [confirmedPreview, setConfirmedPreview] = useState(null);

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setError("");
    setConfirmedPreview(null);
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError(
        "Only JPEG photos are accepted. If you're using an iPhone, HEIC photos work too and will be converted automatically. PNG, PDF, and screenshots are not accepted."
      );
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. Please choose a photo under ${MAX_SIZE_MB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setRawSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const handleConfirmCrop = async () => {
    try {
      if (!croppedAreaPixels) return;
      const blob = await getCroppedBlob(rawSrc, croppedAreaPixels);
      const file = new File([blob], "photo.jpg", { type: "image/jpeg" });
      setConfirmedPreview(URL.createObjectURL(blob));
      onPhotoReady(file);
    } catch (err) {
      setError("Could not process the crop. Please try again.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-4 text-xs">
        <div className="flex-1 text-center">
          <div className="border-2 border-green-500 rounded p-2 bg-green-50">
            <p className="font-semibold text-green-700">✓ Good photo</p>
            <p className="text-gray-600">Plain background, face fully visible, no filters</p>
          </div>
        </div>
        <div className="flex-1 text-center">
          <div className="border-2 border-red-400 rounded p-2 bg-red-50">
            <p className="font-semibold text-red-700">✗ Rejected photo</p>
            <p className="text-gray-600">Blurry, cropped face, sunglasses/hats, group photo</p>
          </div>
        </div>
      </div>

      {!rawSrc && (
        <input
          type="file"
          accept="image/jpeg,image/jpg,image/heic,image/heif"
          onChange={handleFileChange}
          className="block w-full text-sm border rounded p-2"
        />
      )}

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {rawSrc && !confirmedPreview && (
        <div className="space-y-2">
          <div className="relative w-full h-80 bg-gray-900 rounded overflow-hidden">
            <Cropper
              image={rawSrc}
              crop={crop}
              zoom={zoom}
              aspect={3 / 4}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleConfirmCrop}
              className="flex-1 bg-blue-600 text-white rounded py-2 text-sm font-medium"
            >
              Confirm crop
            </button>
            <button
              type="button"
              onClick={() => setRawSrc(null)}
              className="flex-1 bg-gray-200 rounded py-2 text-sm font-medium"
            >
              Choose different photo
            </button>
          </div>
        </div>
      )}

      {confirmedPreview && (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">This is exactly how your photo will be printed:</p>
          <img src={confirmedPreview} alt="Confirmed crop preview" className="w-40 mx-auto rounded border" />
          <button
            type="button"
            onClick={() => {
              setConfirmedPreview(null);
              setRawSrc(null);
            }}
            className="block mx-auto text-sm text-blue-600 underline"
          >
            Retake / re-crop
          </button>
        </div>
      )}
    </div>
  );
};

export default PhotoUploadCrop;

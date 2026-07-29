import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import PhotoUploadCrop from "../components/PhotoUploadCrop";

const ResubmitForm = () => {
  const { resubmitToken } = useParams();
  const [context, setContext] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    api
      .get(`/students/resubmit/${resubmitToken}`)
      .then(({ data }) => setContext(data))
      .catch((err) => setLoadError(err.response?.data?.message || "Invalid or expired link."));
  }, [resubmitToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!photoFile) {
      setFormError("Please upload and confirm-crop a new photo.");
      return;
    }
    const formData = new FormData();
    formData.append("photo", photoFile);

    setSubmitting(true);
    try {
      await api.post(`/students/resubmit/${resubmitToken}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setDone(true);
    } catch (err) {
      setFormError(err.response?.data?.message || "Resubmission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <p className="text-red-600 font-medium">{loadError}</p>
      </div>
    );
  }

  if (!context) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-6 rounded shadow max-w-md text-center">
          <h2 className="text-lg font-bold text-green-700 mb-2">Photo resubmitted</h2>
          <p>Thank you. Your new photo has been sent for review.</p>
        </div>
      </div>
    );
  }

  const reasonLabels = {
    blurry: "Photo was blurry",
    face_obscured: "Face was obscured",
    incorrect_crop: "Incorrect crop / framing",
    wrong_person: "Wrong person in photo",
    other: "Other"
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <form onSubmit={handleSubmit} className="bg-white max-w-md mx-auto p-6 rounded shadow space-y-4">
        <h1 className="text-lg font-bold">{context.college.name} — Resubmit Photo</h1>
        <p className="text-sm text-gray-700">
          Hi {context.student.fullNameEn}, your previous photo was rejected:
        </p>
        {context.student.lastRejection && (
          <div className="bg-red-50 border border-red-200 rounded p-3 text-sm">
            <p className="font-medium text-red-700">
              Reason: {reasonLabels[context.student.lastRejection.reason] || context.student.lastRejection.reason}
            </p>
            {context.student.lastRejection.note && <p className="text-gray-700 mt-1">{context.student.lastRejection.note}</p>}
          </div>
        )}

        <PhotoUploadCrop onPhotoReady={setPhotoFile} />

        {formError && <p className="text-red-600 text-sm">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 rounded font-medium disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Resubmit photo"}
        </button>
      </form>
    </div>
  );
};

export default ResubmitForm;

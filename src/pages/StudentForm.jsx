import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import PhotoUploadCrop from "../components/PhotoUploadCrop";

const StudentForm = () => {
  const { token } = useParams();
  const [college, setCollege] = useState(null);
  const [loadError, setLoadError] = useState("");

  const [fullNameEn, setFullNameEn] = useState("");
  const [fullNameAr, setFullNameAr] = useState("");
  const [studentId, setStudentId] = useState("");
  const [photoFile, setPhotoFile] = useState(null);

  const [rosterMsg, setRosterMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    api
      .get(`/colleges/public/${token}`)
      .then(({ data }) => setCollege(data.college))
      .catch((err) => setLoadError(err.response?.data?.message || "This link is invalid."));
  }, [token]);

  const checkRoster = async () => {
    if (!studentId || college?.verificationMode !== "roster") return;
    try {
      const { data } = await api.get(`/students/roster-check/${token}`, { params: { studentId } });
      setRosterMsg(data.fullName ? `Matched: ${data.fullName}` : "Eligible.");
    } catch (err) {
      setRosterMsg(err.response?.data?.message || "Not found on roster.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!photoFile) {
      setFormError("Please upload and confirm-crop your photo before submitting.");
      return;
    }

    const formData = new FormData();
    formData.append("fullNameEn", fullNameEn);
    if (fullNameAr) formData.append("fullNameAr", fullNameAr);
    formData.append("studentId", studentId);
    formData.append("photo", photoFile);

    setSubmitting(true);
    try {
      const { data } = await api.post(`/students/submit/${token}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResult(data);
    } catch (err) {
      setFormError(err.response?.data?.message || "Submission failed.");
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

  if (!college) {
    return <div className="min-h-screen flex items-center justify-center">Loading form...</div>;
  }

  if (result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-6 rounded shadow max-w-md text-center">
          <h2 className="text-lg font-bold text-green-700 mb-2">Success</h2>
          <p>{result.message}</p>
        </div>
      </div>
    );
  }

  const isRTL = college.bilingualForm;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4" dir={isRTL ? "rtl" : "ltr"}>
      <form onSubmit={handleSubmit} className="bg-white max-w-md mx-auto p-6 rounded shadow space-y-4">
        <h1 className="text-lg font-bold">{college.name} — ID Card Submission</h1>

        <div>
          <label className="block text-sm font-medium mb-1">Full Name (English)</label>
          <input
            value={fullNameEn}
            onChange={(e) => setFullNameEn(e.target.value)}
            maxLength={100}
            required
            className="w-full border rounded p-2"
          />
        </div>

        {college.bilingualForm && (
          <div>
            <label className="block text-sm font-medium mb-1">الاسم الكامل (عربي)</label>
            <input
              value={fullNameAr}
              onChange={(e) => setFullNameAr(e.target.value)}
              maxLength={100}
              className="w-full border rounded p-2"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Student ID</label>
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            onBlur={checkRoster}
            required
            className="w-full border rounded p-2"
          />
          {rosterMsg && <p className="text-xs text-gray-600 mt-1">{rosterMsg}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Photo</label>
          <PhotoUploadCrop onPhotoReady={setPhotoFile} />
        </div>

        {formError && <p className="text-red-600 text-sm">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 rounded font-medium disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default StudentForm;

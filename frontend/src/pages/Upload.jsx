import { useState } from "react";
import api from "../services/api";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState([]);

  const handleUpload = async () => {
    try {
      if (!file) {
        alert("Select a file first");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setData(res.data.data);

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  const handleProcess = async () => {
    if (!data.length) {
      alert("No data to process");
      return;
    }

    await api.post("/process", { data });
    alert("🚀 Processing started");
  };

  return (
    <div className="p-6 bg-gray-100 rounded mb-6">

      <h2 className="text-xl font-bold mb-4">Upload Leads</h2>

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4"
      />

      <div className="space-x-2 mb-4">
        <button
          onClick={handleUpload}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Upload
        </button>

        <button
          onClick={handleProcess}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Process
        </button>
      </div>

      {/* 🔥 PREVIEW TABLE */}
      {data.length > 0 && (
        <div className="bg-white p-4 rounded shadow overflow-auto max-h-64">
          <table className="w-full text-sm border">
            <thead>
              <tr className="bg-gray-200">
                {Object.keys(data[0]).map((key) => (
                  <th key={key} className="p-2 border">{key}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="border-t">
                  {Object.values(row).map((val, j) => (
                    <td key={j} className="p-2 border">
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
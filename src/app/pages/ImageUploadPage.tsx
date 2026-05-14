import { useNavigate } from "react-router";
import { useState } from "react";
import { Camera, Upload, X, Check } from "lucide-react";

const uploadSections = [
  { id: "front", label: "Front View", required: false },
  { id: "rear", label: "Rear View", required: false },
  { id: "side", label: "Side View", required: false },
  { id: "preview", label: "Optional Vehicle Image for Report Preview", required: false },
];

export default function ImageUploadPage() {
  const navigate = useNavigate();
  const [uploads, setUploads] = useState<Record<string, File | null>>({
    front: null,
    rear: null,
    side: null,
    preview: null,
  });

  const handleFileChange = (id: string, file: File | null) => {
    setUploads({ ...uploads, [id]: file });
  };

  const handleSubmit = () => {
    navigate("/prediction-result");
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2">Optional Vehicle Images</h2>
          <p className="text-muted-foreground">Upload images only if you want them included in the report preview.</p>
        </div>

        {/* Upload Grid */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {uploadSections.map((section) => (
            <UploadCard
              key={section.id}
              id={section.id}
              label={section.label}
              required={section.required}
              file={uploads[section.id]}
              onChange={handleFileChange}
            />
          ))}
        </div>

        {/* Guidelines */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8">
          <h3 className="font-semibold text-blue-900 mb-3">Image Guidelines</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Take photos in good lighting conditions (daylight preferred)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Ensure the entire vehicle is visible in frame</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Keep images sharp and in focus - avoid blur</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>Images are optional and are not used by the current price prediction model.</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/new-evaluation")}
            className="px-6 py-3 bg-white border border-border text-foreground rounded-xl font-medium hover:bg-muted transition-all"
          >
            Back
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 py-4 rounded-xl font-medium transition-all shadow-md bg-primary text-white hover:bg-primary/90 hover:shadow-lg"
          >
            Continue to Prediction
          </button>
        </div>
      </div>
    </div>
  );
}

interface UploadCardProps {
  id: string;
  label: string;
  required: boolean;
  file: File | null;
  onChange: (id: string, file: File | null) => void;
}

function UploadCard({ id, label, required, file, onChange }: UploadCardProps) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      onChange(id, droppedFile);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      onChange(id, selectedFile);
    }
  };

  const removeFile = () => {
    onChange(id, null);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </h3>
        {file && (
          <button
            onClick={removeFile}
            className="p-1 hover:bg-destructive/10 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-destructive" />
          </button>
        )}
      </div>

      {!file ? (
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="block border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center">
              <Camera className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground mb-1">Drag & Drop</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
            </div>
          </div>
        </label>
      ) : (
        <div className="relative">
          <img
            src={URL.createObjectURL(file)}
            alt={label}
            className="w-full h-48 object-cover rounded-xl"
          />
          <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1">
            <Check className="w-4 h-4" />
            Uploaded
          </div>
        </div>
      )}
    </div>
  );
}

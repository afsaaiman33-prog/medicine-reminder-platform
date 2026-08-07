import { useState } from 'react';
import axios from 'axios';

function OCRScanner({ onMedicineDetected }) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  
  const API_KEY = 'AIzaSyCHTi4qJYOleL-vrc4A8Ya-d8a2D-xUhqk';

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError('');

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];

      try {
        const response = await axios.post(
          `https://vision.googleapis.com/v1/images:annotate?key=${API_KEY}`,
          {
            requests: [{
              image: { content: base64 },
              features: [{ type: 'TEXT_DETECTION' }]
            }]
          }
        );

        const text = response.data.responses[0]?.textAnnotations?.[0]?.description || '';
        setImage(URL.createObjectURL(file));

        // Extract medicine name (first line)
        const lines = text.split('\n').filter(l => l.trim());
        if (lines.length > 0) {
          const name = lines[0].trim().replace(/[^a-zA-Z ]/g, '');
          if (name.length > 2) {
            onMedicineDetected({ name, notes: text });
          }
        }
      } catch (err) {
        setError('OCR failed. Try again.');
        console.error(err);
      }
      setLoading(false);
    };
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
        id="ocr-upload"
      />
      <div className="flex gap-2 flex-wrap justify-center">
  <label htmlFor="ocr-upload" className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
    📁 Choose File
  </label>
  <input
    type="file"
    accept="image/*"
    onChange={handleImageUpload}
    className="hidden"
    id="ocr-upload"
  />

  <label htmlFor="camera-upload" className="cursor-pointer bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600">
    📸 Take Photo
  </label>
  <input
    type="file"
    accept="image/*"
    capture="environment"
    onChange={handleImageUpload}
    className="hidden"
    id="camera-upload"
  />
</div>

{image && (
  <div className="mt-3">
    <img src={image} alt="Uploaded" className="max-h-40 mx-auto rounded shadow" />
  </div>
)}
      {loading && <p className="text-blue-500">🔍 AI reading...</p>}
      {error && <p className="text-red-500">{error}</p>}
    </div>
  );
}

export default OCRScanner;
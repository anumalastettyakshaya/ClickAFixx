
import { useEffect, useRef, useState } from "react";

function ImageUploader({ onImageChange, initialImage = null }) {
  const [preview, setPreview] = useState(initialImage);
  const [fileName, setFileName] = useState(
    initialImage ? "Existing image" : ""
  );
  const [error, setError] = useState("");

  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  // Remove temporary preview URLs when replaced or unmounted
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Handle image selection
  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, JPEG or PNG image.");
      event.target.value = "";
      return;
    }

    setError("");

    const imageURL = URL.createObjectURL(file);

    setPreview(imageURL);
    setFileName(file.name);

    if (onImageChange) {
      onImageChange(file);
    }

    event.target.value = "";
  };

  // Remove selected image
  const handleRemove = () => {
    setPreview(null);
    setFileName("");
    setError("");

    if (cameraRef.current) cameraRef.current.value = "";
    if (galleryRef.current) galleryRef.current.value = "";

    if (onImageChange) {
      onImageChange(null);
    }
  };

  return (
    <div style={styles.container}>
      <h3>Upload Photo</h3>

      {preview ? (
        <div style={styles.previewContainer}>
          <img
            src={preview}
            alt="Selected complaint"
            style={styles.image}
          />

          <p>{fileName}</p>

          <button
            type="button"
            onClick={() => galleryRef.current.click()}
            style={styles.button}
          >
            Replace Image
          </button>

          <button
            type="button"
            onClick={handleRemove}
            style={styles.removeButton}
          >
            Remove Image
          </button>
        </div>
      ) : (
        <div style={styles.uploadContainer}>
          <p>Select a photo of the issue</p>

          <button
            type="button"
            onClick={() => cameraRef.current.click()}
            style={styles.button}
          >
            Take Photo
          </button>

          <button
            type="button"
            onClick={() => galleryRef.current.click()}
            style={styles.button}
          >
            Choose from Gallery
          </button>
        </div>
      )}

      <input
        ref={cameraRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        onChange={handleImageChange}
        hidden
      />

      <input
        ref={galleryRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleImageChange}
        hidden
      />

      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "10px",
    margin: "15px 0",
  },
  uploadContainer: {
    textAlign: "center",
    padding: "20px",
  },
  previewContainer: {
    textAlign: "center",
  },
  image: {
    width: "100%",
    maxWidth: "300px",
    height: "200px",
    objectFit: "cover",
    borderRadius: "8px",
  },
  button: {
    padding: "10px 15px",
    margin: "5px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  removeButton: {
    padding: "10px 15px",
    margin: "5px",
    backgroundColor: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  error: {
    color: "red",
    marginTop: "10px",
  },
};

export default ImageUploader;

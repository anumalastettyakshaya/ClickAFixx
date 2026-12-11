import { useState } from "react";

function LocationPicker({ onLocationChange, initialLocation = null }) {
  const [location, setLocation] = useState(initialLocation);
  const [latitude, setLatitude] = useState(
    initialLocation?.latitude ?? ""
  );
  const [longitude, setLongitude] = useState(
    initialLocation?.longitude ?? ""
  );
  const [address, setAddress] = useState(
    initialLocation?.address ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Get complete address from OpenStreetMap
  const getAddress = async (lat, lng) => {
    try {
      const url =
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Address lookup failed");
      }

      const data = await response.json();

      return data.display_name || "Address unavailable";
    } catch (err) {
      console.error("Address lookup error:", err);
      throw new Error("Unable to retrieve address. Please try again.");
    }
  };

  // Save location and retrieve address
  const saveLocation = async (
    lat,
    lng,
    source,
    accuracy = null
  ) => {
    setLoading(true);
    setError("");

    try {
      const fullAddress = await getAddress(lat, lng);

      const newLocation = {
        latitude: lat,
        longitude: lng,
        address: fullAddress,
        accuracy,
        source,
      };

      setLocation(newLocation);
      setAddress(fullAddress);

      if (onLocationChange) {
        onLocationChange(newLocation);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Detect GPS location
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setLatitude(String(lat));
        setLongitude(String(lng));

        saveLocation(
          lat,
          lng,
          "GPS",
          position.coords.accuracy
        );
      },
      (err) => {
        const messages = {
          1: "Location permission denied. Allow location access.",
          2: "Current location is unavailable. Try again.",
          3: "Location request timed out. Try again.",
        };

        setError(messages[err.code] || "Unable to detect location.");
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Manually enter coordinates
  const handleManualLocation = () => {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      latitude.trim() === "" ||
      longitude.trim() === "" ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setError("Enter valid latitude and longitude values.");
      return;
    }

    saveLocation(lat, lng, "MANUAL");
  };

  return (
    <div style={styles.container}>
      <h3>Select Complaint Location</h3>

      <div style={styles.buttonRow}>
        <button
          type="button"
          onClick={detectLocation}
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Detecting Location..." : "Use Current GPS Location"}
        </button>

        <button
          type="button"
          onClick={handleManualLocation}
          disabled={loading}
          style={styles.button}
        >
          Get Full Address
        </button>
      </div>

      <p>Or enter coordinates manually:</p>

      <div style={styles.coordGrid}>
        <div>
          <label>Latitude</label>
          <input
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="Enter latitude"
            style={styles.input}
          />
        </div>

        <div>
          <label>Longitude</label>
          <input
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="Enter longitude"
            style={styles.input}
          />
        </div>
      </div>

      {loading && <p>Finding your address...</p>}

      {error && <p style={styles.error}>{error}</p>}

      {location && (
        <div style={styles.result}>
          <h4>Selected Location</h4>

          <p>
            <strong>Full Address:</strong>
          </p>
          <p>{address}</p>

          <p>
            <strong>Latitude:</strong> {location.latitude}
          </p>

          <p>
            <strong>Longitude:</strong> {location.longitude}
          </p>

          <p>
            <strong>Source:</strong> {location.source}
          </p>

          {location.accuracy != null && (
            <p>
              <strong>GPS Accuracy:</strong>{" "}
              {Math.round(location.accuracy)} metres
            </p>
          )}
        </div>
      )}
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
  buttonRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    margin: "10px 0 14px",
  },
  button: {
    padding: "10px 15px",
    backgroundColor: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  coordGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
    marginTop: "8px",
  },
  input: {
    display: "block",
    width: "100%",
    padding: "10px",
    margin: "6px 0 10px",
    border: "1px solid #ccc",
    borderRadius: "5px",
    boxSizing: "border-box",
  },
  error: {
    color: "red",
    marginTop: "10px",
  },
  result: {
    marginTop: "15px",
    padding: "12px",
    backgroundColor: "#f0fdf4",
    borderRadius: "5px",
    overflowWrap: "anywhere",
  },
};

export default LocationPicker;
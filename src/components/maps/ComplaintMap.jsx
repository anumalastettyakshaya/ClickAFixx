import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import MapPinPopup from "./MapPinPopup";

// Fix default Leaflet marker icons in Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Create a marker with a different color
const createIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="
      background-color: ${color};
      width: 18px;
      height: 18px;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 1px 5px #555;
    "></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

// Select marker color based on complaint status
const getMarkerColor = (status) => {
  const colors = {
    pending: "#ef4444",
    "in progress": "#f59e0b",
    resolved: "#22c55e",
  };

  return colors[(status || "pending").toLowerCase()] || "#2563eb";
};

// Handle map clicks to select a location
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      if (onLocationSelect) {
        onLocationSelect({
          latitude: event.latlng.lat,
          longitude: event.latlng.lng,
          source: "MAP",
        });
      }
    },
  });

  return null;
}

// Display the map
function ComplaintMap({
  initialPosition = [17.385, 78.4867],
  selectedLocation = null,
  onLocationSelect,
  complaints = [],
}) {
  const [position, setPosition] = useState(initialPosition);

  useEffect(() => {
    if (
      selectedLocation?.latitude != null &&
      selectedLocation?.longitude != null
    ) {
      setPosition([
        selectedLocation.latitude,
        selectedLocation.longitude,
      ]);
    }
  }, [selectedLocation]);

  const handleLocationSelect = (newLocation) => {
    setPosition([
      newLocation.latitude,
      newLocation.longitude,
    ]);

    if (onLocationSelect) {
      onLocationSelect(newLocation);
    }
  };

  return (
    <div style={styles.container}>
      <p>Click anywhere on the map to select or adjust the location.</p>

      <MapContainer
        center={position}
        zoom={13}
        style={styles.map}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler
          onLocationSelect={handleLocationSelect}
        />

        {/* Selected complaint location */}
        <Marker
          position={position}
          draggable={true}
          eventHandlers={{
            dragend(event) {
              const newPosition = event.target.getLatLng();

              handleLocationSelect({
                latitude: newPosition.lat,
                longitude: newPosition.lng,
                source: "MAP",
              });
            },
          }}
        >
          <Popup>Selected Complaint Location</Popup>
        </Marker>

        {/* Existing complaints */}
        {complaints.map((complaint) => {
          if (
            !Number.isFinite(Number(complaint.latitude)) ||
            !Number.isFinite(Number(complaint.longitude))
          ) {
            return null;
          }

          return (
            <Marker
              key={complaint.id}
              position={[
                Number(complaint.latitude),
                Number(complaint.longitude),
              ]}
              icon={createIcon(
                getMarkerColor(complaint.status)
              )}
            >
              <Popup>
                <MapPinPopup complaint={complaint} />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    margin: "15px 0",
  },
  map: {
    width: "100%",
    height: "400px",
    borderRadius: "10px",
    zIndex: 1,
  },
};

export default ComplaintMap;
function MapPinPopup({ complaint }) {
  if (!complaint) return null;

  return (
    <div style={styles.container}>
      <h3>{complaint.title || "Reported Issue"}</h3>

      <p>
        <strong>Category:</strong>{" "}
        {complaint.category || "Not available"}
      </p>

      <p>
        <strong>Status:</strong>{" "}
        {complaint.status || "Pending"}
      </p>

      {complaint.description && (
        <p>{complaint.description}</p>
      )}

      {complaint.imageUrl && (
        <img
          src={complaint.imageUrl}
          alt="Reported issue"
          style={styles.image}
        />
      )}
    </div>
  );
}

const styles = {
  container: {
    minWidth: "180px",
    maxWidth: "250px",
    padding: "5px",
  },
  image: {
    width: "100%",
    maxHeight: "120px",
    objectFit: "cover",
    borderRadius: "6px",
  },
};

export default MapPinPopup;
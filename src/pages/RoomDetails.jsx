import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import BookingForm from "../components/BookingForm";

export default function RoomDetails() {
  const { id } = useParams(); // the :id part of /rooms/:id
  const { profile } = useAuth();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "rooms", id),
      (snap) => {
        setRoom(snap.exists() ? { id: snap.id, ...snap.data() } : null);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
      }
    );
    return unsub;
  }, [id]);

  if (loading) return <p>Loading...</p>;

  if (!room) {
    return (
      <div>
        <p>This room does not exist (anymore).</p>
        <Link to="/">Back to rooms</Link>
      </div>
    );
  }

  return (
    <div className="room-details">
      <Link to="/">&larr; Back to rooms</Link>

      <h1>{room.name}</h1>
      <p>
        {room.type} · up to {room.capacity} persons · {room.pricePerNight} /
        night
      </p>

      {room.description && <p>{room.description}</p>}

      {room.amenities?.length > 0 && (
        <>
          <h2>Amenities</h2>
          <ul>
            {room.amenities.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </>
      )}

      <h2>Photos</h2>
      {room.photos?.length > 0 ? (
        <div className="gallery">
          {room.photos.map((url) => (
            <img key={url} src={url} alt={room.name} width="240" />
          ))}
        </div>
      ) : (
        <p>No photos yet.</p>
      )}

      {profile?.role === "guest" && <BookingForm room={room} />}
    </div>
  );
}
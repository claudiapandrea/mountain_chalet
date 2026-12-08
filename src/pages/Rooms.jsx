import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import RoomForm from "../components/RoomForm";

export default function Rooms() {
  const { isManager } = useAuth();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null); // room currently being edited
  const [error, setError] = useState("");


  const [search, setSearch] = useState("");
  const [minCapacity, setMinCapacity] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  
  useEffect(() => {
    const q = query(collection(db, "rooms"), orderBy("name"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
      }
    );
    return unsub; // stop listening when the page is left
  }, []);

  async function handleDelete(room) {
    if (!window.confirm(`Delete the room "${room.name}"?`)) return;
    setError("");
    try {
      await deleteDoc(doc(db, "rooms", room.id));
    } catch (err) {
      console.error(err);
      setError("Could not delete the room.");
    }
  }

  const filtered = rooms.filter((room) => {
    const matchesName = room.name
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCapacity =
      minCapacity === "" || room.capacity >= Number(minCapacity);
    const matchesPrice =
      maxPrice === "" || room.pricePerNight <= Number(maxPrice);
    return matchesName && matchesCapacity && matchesPrice;
  });

  return (
    <div className="rooms-page">
      <h1>Rooms</h1>

      <div className="filters">
        <input
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="number"
          min="1"
          placeholder="Min. capacity"
          value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Max. price per night"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading rooms...</p>}
      {!loading && filtered.length === 0 && <p>No rooms found.</p>}

      <div className="room-list">
        {filtered.map((room) =>
          editingId === room.id ? (
            <RoomForm
              key={room.id}
              room={room}
              onDone={() => setEditingId(null)}
            />
          ) : (
            <div key={room.id} className="room-card">
              <h3>{room.name}</h3>
              <p>
                {room.type} · up to {room.capacity} persons ·{" "}
                {room.pricePerNight} / night
              </p>
              {room.amenities?.length > 0 && (
                <p>Amenities: {room.amenities.join(", ")}</p>
              )}

              <Link to={`/rooms/${room.id}`}>View details</Link>

              {isManager && (
                <div className="card-actions">
                  <button onClick={() => setEditingId(room.id)}>Edit</button>
                  <button onClick={() => handleDelete(room)}>Delete</button>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {isManager && <RoomForm />}
    </div>
  );
}
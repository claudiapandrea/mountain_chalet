import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { todayString } from "../bookingUtils";

export default function MyBookings() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const q = query(collection(db, "bookings"), where("guestId", "==", user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        // newest first (a just-created booking has no server timestamp yet)
        const time = (b) => b.createdAt?.toMillis?.() ?? Date.now();
        list.sort((a, b) => time(b) - time(a));
        setBookings(list);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
      }
    );
    return unsub;
  }, [user.uid]);

  function canCancel(b) {
    return (
      (b.status === "pending" || b.status === "approved") &&
      todayString() < b.checkIn
    );
  }

  async function handleCancel(b) {
    if (!window.confirm(`Cancel your booking for "${b.roomName}"?`)) return;
    setError("");
    try {
      await updateDoc(doc(db, "bookings", b.id), { status: "cancelled" });
    } catch (err) {
      console.error(err);
      setError("Could not cancel the booking.");
    }
  }

  return (
    <div className="bookings-page">
      <h1>My bookings</h1>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && bookings.length === 0 && <p>You have no bookings yet.</p>}

      {bookings.map((b) => (
        <div key={b.id} className="booking-card">
          <h3>{b.roomName}</h3>
          <p>
            {b.checkIn} to {b.checkOut} · {b.persons} person(s)
          </p>
          <p>Status: {b.status}</p>
          {b.rejectionReason && <p>Reason: {b.rejectionReason}</p>}
          {b.managerNote && <p>Manager's note: {b.managerNote}</p>}

          {canCancel(b) && (
            <button onClick={() => handleCancel(b)}>Cancel booking</button>
          )}
        </div>
      ))}
    </div>
  );
}
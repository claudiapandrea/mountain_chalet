import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { datesOverlap, nightsBetween, todayString } from "../bookingUtils";

export default function BookingForm({ room }) {
  const { user, profile } = useAuth();

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [persons, setPersons] = useState(1);
  const [booked, setBooked] = useState([]); // approved bookings of this room
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  // live list of the approved bookings of this room
  useEffect(() => {
    const q = query(
      collection(db, "bookings"),
      where("roomId", "==", room.id),
      where("status", "==", "approved")
    );
    const unsub = onSnapshot(
      q,
      (snap) => setBooked(snap.docs.map((d) => d.data())),
      (err) => console.error(err)
    );
    return unsub;
  }, [room.id]);

  const upcoming = booked
    .filter((b) => b.checkOut >= todayString())
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const count = Number(persons);

    if (checkIn < todayString()) {
      return setError("The check-in date cannot be in the past.");
    }
    if (checkOut <= checkIn) {
      return setError("The check-out date must be after the check-in date.");
    }
    if (!Number.isInteger(count) || count < 1 || count > room.capacity) {
      return setError(
        `This room accepts between 1 and ${room.capacity} persons.`
      );
    }
    if (booked.some((b) => datesOverlap(checkIn, checkOut, b.checkIn, b.checkOut))) {
      return setError("These dates are not available for this room.");
    }

    setBusy(true);
    try {
      await addDoc(collection(db, "bookings"), {
        roomId: room.id,
        roomName: room.name,
        guestId: user.uid,
        guestName: profile.fullName,
        checkIn,
        checkOut,
        persons: count,
        status: "pending",
        rejectionReason: "",
        managerNote: "",
        createdAt: serverTimestamp(),
      });

      const nights = nightsBetween(checkIn, checkOut);
      setSuccess(
        `Booking submitted: ${nights} night(s), total ${(
          nights * room.pricePerNight
        ).toFixed(2)}. It is now waiting for the manager's approval.`
      );
      setCheckIn("");
      setCheckOut("");
      setPersons(1);
    } catch (err) {
      console.error(err);
      setError("Could not submit the booking. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="booking-box">
      <h2>Book this room</h2>

      {upcoming.length > 0 && (
        <>
          <p>Already booked:</p>
          <ul>
            {upcoming.map((b, i) => (
              <li key={i}>
                {b.checkIn} to {b.checkOut}
              </li>
            ))}
          </ul>
        </>
      )}

      <form onSubmit={handleSubmit}>
        <label>
          Check-in
          <input
            type="date"
            min={todayString()}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            required
          />
        </label>

        <label>
          Check-out
          <input
            type="date"
            min={checkIn || todayString()}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            required
          />
        </label>

        <label>
          Number of persons
          <input
            type="number"
            min="1"
            max={room.capacity}
            value={persons}
            onChange={(e) => setPersons(e.target.value)}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}
        {success && <p>{success}</p>}

        <button type="submit" disabled={busy}>
          {busy ? "Submitting..." : "Submit booking"}
        </button>
      </form>
    </div>
  );
}
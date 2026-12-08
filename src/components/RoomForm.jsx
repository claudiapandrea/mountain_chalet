import { useState } from "react";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const EMPTY_FORM = {
  name: "",
  type: "double",
  capacity: "",
  pricePerNight: "",
  description: "",
  amenities: "", 
};


function toForm(room) {
  if (!room) return EMPTY_FORM;
  return {
    name: room.name,
    type: room.type,
    capacity: String(room.capacity),
    pricePerNight: String(room.pricePerNight),
    description: room.description || "",
    amenities: (room.amenities || []).join(", "),
  };
}


export default function RoomForm({ room = null, onDone }) {
  const isEdit = room !== null;

  const [form, setForm] = useState(toForm(room));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const data = {
      name: form.name.trim(),
      type: form.type,
      capacity: Number(form.capacity),
      pricePerNight: Number(form.pricePerNight),
      description: form.description.trim(),
      amenities: form.amenities
        .split(",")
        .map((a) => a.trim())
        .filter((a) => a !== ""),
    };

    try {
      if (isEdit) {
        await updateDoc(doc(db, "rooms", room.id), data);
      } else {
        await addDoc(collection(db, "rooms"), {
          ...data,
          photos: [], // filled in later, when image upload is added
          createdAt: serverTimestamp(),
        });
        setForm(EMPTY_FORM);
      }
      if (onDone) onDone();
    } catch (err) {
      console.error(err);
      setError("Could not save the room. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="room-form">
      <h2>{isEdit ? "Edit room" : "Add a room"}</h2>

      <label>
        Name
        <input name="name" value={form.name} onChange={handleChange} required />
      </label>

      <label>
        Type
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="single">Single</option>
          <option value="double">Double</option>
          <option value="family">Family</option>
          <option value="suite">Suite</option>
        </select>
      </label>

      <label>
        Capacity (persons)
        <input
          type="number"
          name="capacity"
          min="1"
          value={form.capacity}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Price per night
        <input
          type="number"
          name="pricePerNight"
          min="0"
          step="0.01"
          value={form.pricePerNight}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          rows="3"
          value={form.description}
          onChange={handleChange}
        />
      </label>

      <label>
        Amenities (comma-separated)
        <input
          name="amenities"
          placeholder="Wi-Fi, balcony, fireplace"
          value={form.amenities}
          onChange={handleChange}
        />
      </label>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={busy}>
        {busy ? "Saving..." : isEdit ? "Save changes" : "Add room"}
      </button>

      {isEdit && (
        <button type="button" onClick={onDone}>
          Cancel
        </button>
      )}
    </form>
  );
}
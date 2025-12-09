import React from "react";
import { HiOutlineArrowNarrowRight } from "react-icons/hi";
import axios from "axios";
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Reservation = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleReservation = async (e) => {
    e.preventDefault();
    // Prevent immediate double-call reentrancy (synchronous guard)
    if (submittingRef.current) return;
    submittingRef.current = true;
    if (isSubmitting) {
      // already in-flight, bail out
      submittingRef.current = false;
      return;
    }
    setIsSubmitting(true);
    try {
      // client-side validation and sanitization for phone
      const sanitizedPhone = String(phone).replace(/\D/g, "");
      if (sanitizedPhone.length < 10 || sanitizedPhone.length > 11) {
        toast.dismiss();
        toast.error("Phone number must contain 10 or 11 digits.");
        setIsSubmitting(false);
        submittingRef.current = false;
        return;
      }

      // use sanitized phone value for sending
      const { data } = await axios.post(
        `${API_BASE}/api/v1/reservation/send`,
        { firstName, lastName, email, phone: sanitizedPhone, date, time },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );
      toast.dismiss();
      toast.success(data.message);
      setFirstName("");
      setLastName("");
      setPhone("");
      setEmail("");
      setTime("");
      setDate("");
      navigate("/success");
    } catch (error) {
      // Log full error to browser console for debugging
      console.error("Reservation error (axios):", error);
      console.error("Reservation error response:", error?.response);
      const message = error?.response?.data?.message || error.message || "Something went wrong";
      toast.dismiss();
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <section className="reservation" id="reservation">
      <div className="container">
        <div className="banner">
          <img src="/reservation.png" alt="res" />
        </div>
        <div className="banner">
          <div className="reservation_form_box">
            <h1>MAKE A RESERVATION</h1>
            <p>For Further Questions, Please Call</p>
            <form onSubmit={handleReservation}>
              <div>
                <input
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
              <div>
                <input
                  type="date"
                  placeholder="Date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <input
                  type="time"
                  placeholder="Time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  className="email_tag"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Phone (11 digits)"
                  value={phone}
                  maxLength={11}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'RESERVING...' : 'RESERVE NOW'}{" "}
                <span>
                  <HiOutlineArrowNarrowRight />
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reservation;

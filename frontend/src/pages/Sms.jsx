import React, { useState } from "react";

const Sms = () => {
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  const sendSms = async () => {
    if (!to || !message) {
      alert("Please enter both number and message!");
      return;
    }

    try {
      setStatus("Sending...");
      const response = await fetch("http://localhost:5000/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, message }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus("✅ Message sent successfully to your phone!");
      } else {
        setStatus(`❌ Failed: ${data.details || data.error}`);
      }
    } catch (err) {
      setStatus(`⚠️ Error: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 font-sans p-6">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Send SMS Notification 📱
        </h1>

        <label className="block mb-2 font-medium">Recipient Number:</label>
        <input
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="+91XXXXXXXXXX"
          className="border border-gray-300 rounded px-3 py-2 w-full mb-4"
        />

        <label className="block mb-2 font-medium">Message:</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="border border-gray-300 rounded px-3 py-2 w-full h-24 mb-4"
        />

        <button
          onClick={sendSms}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-500 transition"
        >
          Send SMS
        </button>

        {status && (
          <p className="text-center mt-4 text-gray-700">{status}</p>
        )}
      </div>
    </div>
  );
};

export default Sms;

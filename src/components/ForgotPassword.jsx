import React, { useState } from "react";
import { redirect, useNavigate } from "react-router-dom";
import { MdAlternateEmail } from "react-icons/md";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleReset = () => {
    // For now just go back to Login after "sending" reset link
    fetch("https://13.229.232.223:5000/forgot-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        redirect: "http://localhost:5173/ResetPassword",
        email: email,
      }),
      mode: "cors", // Enables CORS request
      credentials: "include", // Include cookies for session management
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok " + response.statusText);
        }
        return response.json();
      })
      .then((data) => {
        alert(`Password reset link sent to ${email}`);
        navigate("/");
      })
      .catch((error) => {
        console.error("Fetch error:", error);
      });
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gray-100 text-gray-800">
      <div className="w-[90%] max-w-sm md:max-w-md lg:max-w-md p-6 bg-white flex-col flex items-center gap-4 rounded-xl border border-gray-200 shadow-lg">
        {/* Logo */}
        <img
          src="/logo.png"
          alt="logo"
          onClick={() => navigate("/")}
          className="w-20 md:w-24 rounded-xl cursor-pointer hover:scale-105 transition"
        />

        {/* Heading */}
        <h1 className="text-lg md:text-xl font-semibold text-gray-800">
          Forgot Password?
        </h1>
        <p className="text-sm text-gray-600 text-center">
          Enter your registered email and we’ll send you a reset link.
        </p>

        {/* Email input */}
        <div className="w-full flex items-center bg-white border border-gray-300 p-2 rounded-lg gap-2 focus-within:ring-2 focus-within:ring-blue-300">
          <MdAlternateEmail className="text-gray-500" />
          <input
            type="email"
            placeholder="Email account"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent border-0 w-full outline-none text-sm md:text-base text-gray-800"
          />
        </div>

        {/* Reset button */}
        <button
          onClick={handleReset}
          disabled={!email}
          className={`w-full p-2 rounded-xl mt-4 font-semibold text-sm md:text-base transition
            ${
              email
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
        >
          Send Reset Link
        </button>

        {/* Back to login */}
        <div className="text-sm text-gray-600 mt-2">
          Remembered your password?{" "}
          <span
            className="text-blue-600 hover:underline hover:text-blue-800 cursor-pointer"
            onClick={() => navigate("/")}
          >
            Go back to Login
          </span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

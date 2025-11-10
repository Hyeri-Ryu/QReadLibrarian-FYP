import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAlternateEmail } from "react-icons/md";
import { FaFingerprint, FaRegEye, FaRegEyeSlash } from "react-icons/fa";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleForgotPassword = () => {
    navigate("/ForgotPassword");
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault(); 
    setLoading(true);
    setError("");
    fetch("https://13.229.232.223:5000/librarian/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email, password: password }),
      mode: "cors",
      credentials: "include",
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Invalid email or password");
        }
        return data;
      })
      .then((data) => {
        console.log("Login successful:", data);
        navigate("/OTP", { replace: true });
      })
      .catch((error) => {
        console.error("Login failed:", error.message);
        alert(error.message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gray-100 text-gray-800">
      <div className="w-[90%] max-w-sm md:max-w-md lg:max-w-md p-6 bg-white flex-col flex items-center gap-4 rounded-xl border border-gray-200 shadow-lg">
        <img src="/logo.png" alt="logo" className="w-20 md:w-24 rounded-xl" />
        <h1 className="text-lg md:text-xl font-semibold text-gray-800">
          Welcome to QRead Librarian portal
        </h1>

        {/* ✅ Wrap in form */}
        <form onSubmit={handleLogin} className="w-full flex flex-col gap-3">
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

          <div className="w-full flex items-center bg-white border border-gray-300 p-2 rounded-lg gap-2 relative focus-within:ring-2 focus-within:ring-blue-300">
            <FaFingerprint className="text-gray-500" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-0 w-full outline-none text-sm md:text-base text-gray-800"
            />
            {showPassword ? (
              <FaRegEyeSlash
                className="absolute right-4 text-gray-500 cursor-pointer hover:text-gray-700"
                onClick={togglePasswordVisibility}
              />
            ) : (
              <FaRegEye
                className="absolute right-4 text-gray-500 cursor-pointer hover:text-gray-700"
                onClick={togglePasswordVisibility}
              />
            )}
          </div>

          <div className="w-full text-left">
            Forgot Password?
            <span
              className="text-blue-600 hover:underline hover:text-blue-800 cursor-pointer"
              onClick={handleForgotPassword}
            >
              {" "}
              Click here...
            </span>
          </div>

          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

          <button
            type="submit" 
            disabled={!email || loading}
            className={`w-full p-2 rounded-xl mt-4 font-semibold text-sm md:text-base transition
              ${
                email && !loading
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-gray-300 text-gray-500"
              }`}
          >
            {loading ? (
              <>
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin inline-block mr-2"></span>
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

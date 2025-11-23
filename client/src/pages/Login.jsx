import React, { useState } from "react";
import { useAuthStore } from "../store/authstore";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const login = useAuthStore((state) => state.login);
  const isLoggingIn = useAuthStore((state) => state.isLoggingIn);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const { email, password } = formData;

    if (!email || !password) {
      return alert("Please fill in both fields.");
    }

    await login(formData);
  };

  const handleGoogleLogin = () => {
    // Add Google OAuth login logic here
    toast.success("Google login clicked");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black px-4 sm:px-0">
      <div className="w-full max-w-md bg-[#111] p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center">
          Welcome Back!
        </h2>

        <form className="space-y-5 text-sm sm:text-base" onSubmit={handleLogin}>
          <div>
            <label className="block text-gray-400 mb-1">Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md bg-[#222] text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-1">Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md bg-[#222] text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full bg-white text-black font-medium py-2 rounded-md hover:bg-gray-200 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? "Logging in..." : "Log In"}
          </button>
        </form>

        <div className="my-6 border-t border-gray-700 text-center text-gray-400 text-sm">
          
        </div>

        <p className="text-sm text-gray-400 text-center mt-6">
          Don’t have an account?{" "}
          <Link to="/signup" className="text-blue-500 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

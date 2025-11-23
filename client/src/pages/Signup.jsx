import React, { useState } from "react";
import { useAuthStore } from "../store/authstore";
import { Link } from "react-router-dom";

const Signup = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const signup = useAuthStore((state) => state.signup);
  const isSigningUp = useAuthStore((state) => state.isSigningUp);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    const { fullName, email, password } = formData;

    if (!fullName || !email || !password) {
      return alert("Please fill in all fields.");
    }

    await signup(formData);
  };

  const handleGoogleSignup = () => {
    console.log("Google signup clicked");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black px-4 sm:px-0">
      <div className="w-full max-w-md bg-[#111] p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-semibold text-white mb-6 text-center">
          Create an Account
        </h2>

        <form className="space-y-5 ext-sm sm:text-base" onSubmit={handleSignup}>
          <div>
            <label className="block text-gray-400 mb-1">Full Name</label>
            <input
              type="text"
              name="fullName"
              placeholder="Ajinkya Bagul"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md bg-[#222] text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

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
            disabled={isSigningUp}
            className="w-full bg-white text-black font-medium py-2 rounded-md hover:bg-gray-200 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSigningUp ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="my-6 border-t border-gray-700 text-center text-gray-400 text-sm">

        </div>


        <p className="text-sm text-gray-400 text-center mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-500 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;

'use client';
import React, { useState, useEffect } from 'react';
import Image from "next/image";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaUser } from 'react-icons/fa';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter()
  useEffect(() => {
    document.title = "Register — BlackPearl";
  }, []);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmpassword, setConfirmpassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    setIsDisabled(true);
    e.preventDefault();
    if (password !== confirmpassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        alert('Registration successful! Please log in.');
        localStorage.setItem('token', data.token);
        localStorage.setItem("userId",data.userId)
        router.push('/account/login');
      } else {
        const errorText = await response.text();
        alert('Registration failed. Please try again.' + (errorText ? ` (${errorText})` : ''));
        setIsDisabled(false)
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred. Please try again.');
      setIsDisabled(false)
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-gray-100 via-gray-200 to-gray-300 p-4">
      {/* Background decorative elements */}
      <Head>
        <title>My page title</title>
        <meta property="og:title" content="My page title" key="title" />
      </Head>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-black opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gray-400 opacity-10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header Section */}
          <div className="bg-linear-to-r from-gray-800 to-black p-8 text-white text-center">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg">
                <Image src="/logo.png" alt="Black Pearl Logo" width={60} height={60} className="object-contain" />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2 text-white">Create Account</h1>
            <p className="text-gray-300 text-sm">Join us and start your journey</p>
          </div>

          {/* Form Section */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Name Input */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaUser className="text-gray-400" size={20} />
                  </div>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    required
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none transition-colors duration-300 text-gray-900"
                  />
                </div>
              </div>
              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaEnvelope className="text-gray-400" size={20} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none transition-colors duration-300 text-gray-900"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaLock className="text-gray-400" size={20} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-12 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none transition-colors duration-300 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <FaEyeSlash size={20} className='text-black'/> : <FaEye size={20} className='text-black'/>}
                  </button>
                </div>
              </div>

              {/* confirm Password Input */}
              <div>
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FaLock className="text-gray-400" size={20} />
                  </div>
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmpassword}
                    onChange={(e) => setConfirmpassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                    className="w-full pl-12 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none transition-colors duration-300 text-gray-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <FaEyeSlash size={20} className='text-black'/> : <FaEye size={20} className='text-black'/>}
                  </button>
                </div>
              </div>

              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isDisabled}
                className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
              >
                Sign Up
                <FaArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
              </button>
            </form>


            

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                You have an account?{' '}
                <Link href="/account/login" className="font-semibold text-black hover:underline">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Legal Notice */}
        <p className="text-center text-xs text-gray-600 mt-6 px-4">
          By signing in, you agree to our{' '}
          <a href="#" className="underline hover:text-black">Terms of Service</a>
          {' '}and{' '}
          <a href="#" className="underline hover:text-black">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}
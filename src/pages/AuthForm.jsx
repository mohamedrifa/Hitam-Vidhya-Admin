import React, { useState } from 'react';
import Login from './Login';
import Signup from './Signup';

export default function AuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);

  

  return (
    <div className="min-h-screen flex items-center justify-center font-quicksand bg-cover bg-center bg-gray-100">
      <div className="relative w-full max-w-5xl mx-4 md:mx-auto h-auto md:h-[550px] bg-white/90 backdrop-blur-md shadow-2xl rounded-md flex flex-col md:flex-row overflow-hidden">
        
        {/* Desktop Left Panel */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-br from-[#f5c600] to-[#018002] text-white flex-col justify-center items-center p-10 transition-all duration-700 ease-in-out">
          {isSignUp ? (
            <>
              <h2 className="text-3xl font-bold mb-2 drop-shadow">Welcome Back!</h2>
              <p className="mb-6 text-sm text-center drop-shadow">
                To keep connected with us please<br />
                login with your personal info
              </p>
              <button
                className="px-6 py-2 bg-white text-[#018002] font-semibold rounded-full hover:bg-[#f5c600] transition shadow"
                onClick={() => setIsSignUp(false)}
              >
                Login
              </button>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold mb-2 drop-shadow">New Here?</h2>
              <p className="mb-6 text-sm text-center drop-shadow">
                Enter your personal details<br />
                to create your account
              </p>
              <button
                className="px-6 py-2 bg-white text-[#018002] font-semibold rounded-full hover:bg-[#f5c600] transition shadow"
                onClick={() => setIsSignUp(true)}
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Right Panel */}
        <div className="w-full md:w-1/2 bg-white flex flex-col justify-center items-center px-6 py-8 md:px-10 animate-fadeIn">
          <div className="w-full max-w-sm">
            {isSignUp ? <Signup /> : <Login />}

            {/* Mobile Toggle */}
            <div className="mt-6 text-center md:hidden">
              {isSignUp ? (
                <p className="text-sm">
                  Already have an account?{' '}
                  <button
                    className="text-[#018002] font-semibold hover:underline"
                    onClick={() => setIsSignUp(false)}
                  >
                    Login
                  </button>
                </p>
              ) : (
                <p className="text-sm">
                  Don’t have an account?{' '}
                  <button
                    className="text-[#018002] font-semibold hover:underline"
                    onClick={() => setIsSignUp(true)}
                  >
                    Sign Up
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { FaGithub, FaLinkedin, FaSun, FaMoon } from "react-icons/fa";

function Navbar() {
  // ✅ Read saved theme on first load instead of always defaulting to false
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  const glassBtnClass = "flex items-center gap-2 px-5 py-2 bg-white/30 dark:bg-gray-800/40 backdrop-blur-md border border-white/40 dark:border-gray-700/50 rounded-xl shadow-sm transition-all duration-500 text-gray-700 dark:text-gray-200 font-medium hover:scale-105 active:scale-95";

  return (
    <nav className="w-full flex items-center justify-between px-10 py-5 bg-[#F8FAFF] dark:bg-[#0F172A] transition-colors duration-500">

      <div className="flex items-center gap-2">
        <span className="text-2xl font-bold text-[#233569] dark:text-white">BG Removal</span>
      </div>

      <div className="hidden lg:flex items-center gap-4">
        {/* ✅ Replace href="#" with your actual links */}
        <a href="https://github.com/your-username" target="_blank" rel="noreferrer" className={glassBtnClass}>
          <FaGithub size={20} /> Github
        </a>
        <a href="https://linkedin.com/in/your-username" target="_blank" rel="noreferrer" className={glassBtnClass}>
          <FaLinkedin size={20} /> LinkedIn
        </a>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500 dark:text-gray-400">Light</span>

        <div
          onClick={() => setDark(!dark)}
          className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-500 ${dark ? 'bg-indigo-600' : 'bg-gray-300'}`}
        >
          <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-500 ${dark ? 'translate-x-7' : 'translate-x-0'}`}>
            <div className="flex items-center justify-center h-full">
              {dark ? <FaMoon size={10} className="text-indigo-600" /> : <FaSun size={10} className="text-yellow-500" />}
            </div>
          </div>
        </div>

        <span className="text-sm text-gray-500 dark:text-gray-400">Dark</span>
      </div>
    </nav>
  );
}

export default Navbar;
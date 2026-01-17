import React from 'react';
import { Bell, Globe } from 'lucide-react';

const Navbar = () => {
  return (
    <div className="fixed top-0 left-80 right-0 h-24 bg-white border-b-4 border-[#004B87] shadow-xl flex items-center justify-between px-12 z-20">
      <div>
        <h1 className="text-2xl font-bold text-[#004B87] tracking-tight">Agent Dashboard</h1>
        <p className="text-base text-gray-500 mt-1">Welcome back, <span className="font-semibold text-[#004B87]">Agent Karim</span></p>
      </div>
      <div className="flex items-center space-x-8">
        <button className="relative">
          <Bell className="text-[#004B87] w-7 h-7" />
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#FF6200] text-white text-xs rounded-full flex items-center justify-center shadow">3</span>
        </button>
        <div className="flex items-center space-x-2 bg-[#F3F6F9] px-3 py-1 rounded-lg border border-[#004B87]">
          <Globe className="text-[#004B87] w-5 h-5" />
          <select className="border-none bg-transparent text-[#004B87] font-semibold focus:outline-none">
            <option>FR</option>
            <option>EN</option>
          </select>
        </div>
        <div className="flex items-center space-x-3">
          {/* Avatar/logo removed */}
          <div className="flex flex-col items-end">
            <p className="font-semibold text-[#004B87] text-lg">Agent Karim</p>
            <p className="text-sm text-gray-500">Administrator</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar; 
import React from 'react';
import { useNavigate } from 'react-router-dom';
import ExitHeader from "../components/ExitHeader";
import Header from "../components/Header";
const ReportGeneration = () => {
  const navigate = useNavigate();

  // Handle navigation
  const handleBack = () => {
    navigate(-1); // Goes back to the previous page
  };

  const handleLogout = () => {
    navigate('/login'); // Navigates to login page
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800 flex flex-col">
      {/* Top Header */}
      <ExitHeader />
      <Header />
      {/* Main Content Layout */}
      <div className="flex flex-1 gap-6">

        {/* Left Panel */}
        <div className="w-[30%] bg-white rounded-3xl shadow-md p-6 flex flex-col">
          {/* Officer Details */}
          <div className="mb-8">
            <label className="block text-slate-700 font-bold mb-2">දළු කිරීමේ නිලධාරී</label>
            <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-blue-500 font-medium w-full">
              nadeesha@gmail.com
            </div>
          </div>

          {/* Calendar UI Mockup */}
          <div className="bg-[#38a169] rounded-xl overflow-hidden shadow-sm">
            <div className="flex justify-between items-center text-white px-4 py-3 font-bold">
              <span>◀</span>
              <span>June 2026</span>
              <span>▶</span>
            </div>
            <div className="grid grid-cols-7 text-center text-white/90 text-sm p-4 gap-y-3 gap-x-1">
              <div className="font-bold text-yellow-300">S</div><div className="font-bold">M</div><div className="font-bold">T</div><div className="font-bold">W</div><div className="font-bold">T</div><div className="font-bold">F</div><div className="font-bold">S</div>
              <div className="text-white/40">31</div><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div><div>6</div>
              <div>7</div><div>8</div><div>9</div><div>10</div><div>11</div><div>12</div><div>13</div>
              <div>14</div><div>15</div><div>16</div><div>17</div><div>18</div><div>19</div><div>20</div>
              <div>21</div><div>22</div><div>23</div><div>24</div><div>25</div>
              <div className="bg-[#ff4757] rounded-full w-7 h-7 flex items-center justify-center mx-auto text-white font-bold shadow-sm">26</div>
              <div>27</div>
              <div>28</div><div>29</div><div>30</div><div className="text-white/40">1</div><div className="text-white/40">2</div><div className="text-white/40">3</div><div className="text-white/40">4</div>
            </div>
          </div>

          {/* Date Label */}
          <div className="mt-auto pt-8 text-center">
            <p className="text-slate-500 font-bold mb-2 text-lg">දිනය</p>
            <p className="text-4xl font-extrabold text-slate-700">2026-06-26</p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-[70%] bg-white rounded-3xl shadow-md p-10 flex">

          {/* Daily Report Section */}
          <div className="flex-1 pr-10 flex flex-col items-center text-center border-r-2 border-slate-100">
            <h2 className="text-3xl font-bold text-slate-700 mt-10 mb-8">දෛනික වාර්තාව</h2>
            <p className="text-slate-500 leading-relaxed font-medium px-4 mb-auto">
              දෙන ලද දිනයක් තුල සියලු ප්‍රවාහන මාර්ග කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
            </p>
            <button className="w-[80%] bg-[#2fdc71] hover:bg-[#25c060] text-white py-4 rounded-xl font-bold tracking-widest text-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-lg mt-10">
              PRINT
            </button>
          </div>

          {/* Transport Line Report Section */}
          <div className="flex-1 pl-10 flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold text-slate-700 mt-10 mb-8">ප්‍රවාහන මාර්ග වාර්තාව</h2>
            <p className="text-slate-500 leading-relaxed font-medium px-4 mb-10">
              දෙන ලද දිනයක් තුල එක ප්‍රවාහන මාර්ගයක සිදු වූ සියලු සාමාජිකයින්ගේ කිරීම් තොරතුරු මෙහිදී ලබා ගත හැක.
            </p>

            <div className="w-[80%] text-left mb-auto">
              <label className="block text-slate-700 font-bold mb-3">ප්‍රවාහන මාර්ගය</label>
              <div className="flex shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-[#2fdc71] transition-colors">
                <input
                  type="text"
                  className="flex-1 p-3 px-4 focus:outline-none text-slate-700 font-medium"
                  placeholder=""
                />
                <button className="bg-[#2fdc71] hover:bg-[#25c060] px-4 flex items-center justify-center transition-colors">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>

            <button className="w-[80%] bg-[#2fdc71] hover:bg-[#25c060] text-white py-4 rounded-xl font-bold tracking-widest text-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-lg mt-10">
              PRINT
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ReportGeneration;
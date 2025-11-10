import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const librarianName = localStorage.getItem("librarianName") || "Librarian";
  const email = localStorage.getItem("email");

  const initials = librarianName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const logout = () => navigate("/", { replace: true });

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 grid grid-cols-1 lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col bg-slate-900 text-slate-200">
        <div className="p-5 flex justify-center">
          <img
            src="/logo.png"
            alt="QRead Logo"
            className="h-[60px] w-auto object-contain rounded"
          />
        </div>

        {/* Librarian Info */}
        <div className="flex items-center gap-3 px-5 mb-5">
          <div
            className="w-12 h-12 rounded-full bg-indigo-700 text-white grid place-items-center font-extrabold"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="leading-tight">
            <div className="font-bold text-white">{librarianName}</div>
            {email && <div className="text-xs text-slate-400">{email}</div>}
          </div>
        </div>

        <nav className="grid gap-2 px-5">
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate("/Scan")}
          >
            Start scanner
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate("/SearchBook")}
          >
            Search Books
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate("/AddBook")}
          >
            Add New Book
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate("/AccountSettings")}
          >
            Account settings
          </button>
        </nav>
      </aside>

      {/* Right side */}
      <div className="flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-5 bg-gray-50 shadow-sm sticky top-0 z-10 h-[64px]">
          <h1 className="text-lg font-semibold">QRead</h1>
          <button
            onClick={logout}
            className="h-9 rounded-lg border border-transparent px-3.5 font-semibold bg-red-500 text-white hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </header>

        {/* Main */}
        <main className="p-6 flex-1">
          <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <p className="text-gray-600">Welcome, {librarianName}!</p>
            {email && (
              <p className="text-gray-500 text-sm mt-1">
                Your email: {email}
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Home;

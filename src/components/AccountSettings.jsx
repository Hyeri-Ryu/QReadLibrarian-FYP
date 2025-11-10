import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaFingerprint, FaRegEye, FaRegEyeSlash } from 'react-icons/fa';

const AccountSettings = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const librarianName = localStorage.getItem('librarianName') || 'Librarian';
  const librarianId = localStorage.getItem('librarianId') || 'ID';
  const email = localStorage.getItem('email');
  const initials = librarianName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const logout = () => navigate('/', { replace: true });

  const handlePasswordChange = () => {
    if (!oldPassword || !newPassword || !confirmPassword)
      return alert('Please fill all fields!');
    if (newPassword !== confirmPassword)
      return alert('New passwords do not match!');

    setLoading(true);
    fetch('https://13.229.232.223:5000/librarian/account', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: localStorage.getItem('librarianId'),
        password: oldPassword,
        newpassword: newPassword,
      }),
      mode: 'cors',
      credentials: 'include',
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || data.success === false)
          throw new Error(data.message || 'Failed to update password');
        alert('Password successfully updated!');
        setShowModal(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      })
      .catch((err) => alert(err.message || 'Something went wrong!'))
      .finally(() => setLoading(false));
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 grid grid-cols-1 lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col bg-slate-900 text-slate-200">
        <div className="p-5 flex justify-center">
          <img
            src="/logo.png"
            alt="QRead Logo"
            className="h-[60px] w-auto object-contain rounded cursor-pointer hover:opacity-80 transition"
            onClick={() => navigate('/Home')}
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
            onClick={() => navigate('/Scan')}
          >
            Start scanner
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate('/SearchBook')}
          >
            Search Books
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate('/AddBook')}
          >
            Add New Book
          </button>
          <button className="text-left bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5">
            Account settings
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-5 bg-gray-50 shadow-sm sticky top-0 z-10 h-[64px]">
          <h1 className="text-lg font-semibold">Account Settings</h1>
          <button
            onClick={logout}
            className="h-9 rounded-lg border border-transparent px-3.5 font-semibold bg-red-500 text-white hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </header>

        {/* Account Info */}
        <main className="p-6 flex-1">
          <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm max-w-lg mx-auto">
            <h2 className="text-xl font-semibold mb-4">Librarian Details</h2>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Librarian ID
                </label>
                <input
                  type="text"
                  value={librarianId}
                  readOnly
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Name</label>
                <input
                  type="text"
                  value={librarianName}
                  readOnly
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  readOnly
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm bg-gray-100 cursor-not-allowed"
                />
                <span
                  onClick={() => setShowModal(true)}
                  className="text-blue-600 underline cursor-pointer hover:text-blue-800 mt-1 block"
                >
                  Change Password
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Password Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-lg relative">
            <h2 className="text-lg font-semibold mb-4">Update Password</h2>

            <div className="flex flex-col gap-3">
              {/* Old Password */}
              <div className="flex items-center gap-2 relative">
                <FaFingerprint className="text-gray-500" />
                <input
                  type={showOld ? 'text' : 'password'}
                  placeholder="Current Password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg p-2 outline-none text-sm text-gray-800"
                />
                {showOld ? (
                  <FaRegEyeSlash
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowOld(!showOld)}
                  />
                ) : (
                  <FaRegEye
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowOld(!showOld)}
                  />
                )}
              </div>

              {/* New Password */}
              <div className="flex items-center gap-2 relative">
                <FaFingerprint className="text-gray-500" />
                <input
                  type={showNew ? 'text' : 'password'}
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg p-2 outline-none text-sm text-gray-800"
                />
                {showNew ? (
                  <FaRegEyeSlash
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowNew(!showNew)}
                  />
                ) : (
                  <FaRegEye
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowNew(!showNew)}
                  />
                )}
              </div>

              {/* Confirm Password */}
              <div className="flex items-center gap-2 relative">
                <FaFingerprint className="text-gray-500" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg p-2 outline-none text-sm text-gray-800"
                />
                {showConfirm ? (
                  <FaRegEyeSlash
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowConfirm(!showConfirm)}
                  />
                ) : (
                  <FaRegEye
                    className="absolute right-2 cursor-pointer text-gray-500"
                    onClick={() => setShowConfirm(!showConfirm)}
                  />
                )}
              </div>
            </div>

            {/* Modal Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 rounded-lg bg-gray-300 text-gray-700 hover:bg-gray-400"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 rounded-lg text-white ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
                onClick={handlePasswordChange}
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountSettings;

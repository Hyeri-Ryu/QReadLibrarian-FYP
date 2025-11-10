import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const AddBook = () => {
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

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result); // base64 encoded
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters long.");
      return false;
    }
    if (author.trim().length < 3) {
      setError("Author name must be at least 3 characters long.");
      return false;
    }
    if (!condition) {
      setError("Please select a book condition.");
      return false;
    }
    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters long.");
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (validateForm()) {
      setShowConfirm(true);
    }
  };

  const handleAddBook = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    setShowConfirm(false);

    fetch("https://13.229.232.223:5000/librarian/book", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      mode: "cors",
      credentials: "include",
      body: JSON.stringify({
        title,
        author,
        condition,
        description,
        image, // send base64 image
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(data.message || "Failed to add book");
        }
        console.log("Book added:", data);
        return data;
      })
      .then(() => {
        setSuccess("Book added successfully!");
        setTitle("");
        setAuthor("");
        setCondition("");
        setDescription("");
        setImage("");

        // Auto-redirect after 2s
        setTimeout(() => {
          navigate("/SearchBook");
        }, 2000);
      })
      .catch((err) => setError(err.message))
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
            onClick={() => navigate("/Home")}
          />
        </div>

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
          <button className="text-left bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5">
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

      {/* Main Content */}
      <div className="flex flex-col">
        <header className="flex items-center justify-between px-5 bg-gray-50 shadow-sm sticky top-0 z-10 h-[64px]">
          <h1 className="text-lg font-semibold">Add New Book</h1>
          <button
            onClick={logout}
            className="h-9 rounded-lg border border-transparent px-3.5 font-semibold bg-red-500 text-white hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </header>

        <main className="p-6 flex-1">
          <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm max-w-md mx-auto">
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div>
                <h2 className="text-xl font-semibold mb-4">Book Information</h2>

                <label className="block text-sm text-gray-600 mb-1">Book Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Author</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Book Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                  required
                >
                  <option value="">Select Condition</option>
                  <option value="NEW">New</option>
                  <option value="LIKE_NEW">Like New</option>
                  <option value="VERY_GOOD">Very Good</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                  <option value="WORN">Worn</option>
                  <option value="DAMAGED">Damaged</option>
                  <option value="UNUSABLE">Unusable</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">Book Cover</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                {image && (
                  <img
                    src={image}
                    alt="Preview"
                    className="mt-2 h-40 w-auto rounded-md object-contain border"
                  />
                )}
              </div>

              {error && <p className="text-red-600 text-sm">{error}</p>}
              {success && <p className="text-green-600 text-sm">{success}</p>}

              <button
                type="submit"
                disabled={loading}
                className={`w-full p-2 rounded-xl mt-2 font-semibold text-sm bg-blue-600 text-white hover:bg-blue-700 transition ${
                  loading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {loading ? "Adding..." : "Add Book"}
              </button>
            </form>
          </section>
        </main>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full">
            <h2 className="text-lg font-semibold mb-4">Confirm Add Book</h2>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to add this book?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBook}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-blue-700"
              >
                {loading ? "Adding..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddBook;

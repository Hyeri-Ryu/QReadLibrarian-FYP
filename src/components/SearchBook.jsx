import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import QRCode from 'qrcode';

const SearchBook = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const librarianName = localStorage.getItem('librarianName') || 'Librarian';
  const email = localStorage.getItem('email');

  const initials = librarianName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const logout = () => navigate('/', { replace: true });

  // States
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [searchBy, setSearchBy] = useState('id');
  const [sortBy, setSortBy] = useState('id-asc');
  const [selectedAction, setSelectedAction] = useState({});

  // Modal state
  const [modalType, setModalType] = useState(null); // "update" | "delete" | "qr"
  const [selectedBook, setSelectedBook] = useState(null);
  const [editBook, setEditBook] = useState({
    title: '',
    author: '',
    condition: '',
    description: '',
    image: '',
  });
  const [qrData, setQrData] = useState('');

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Fetch all books (initial load)
  useEffect(() => {
    fetch('https://13.229.232.223:5000/book', {
      method: 'GET',
      mode: 'cors',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => setRows(data.data || []))
      .catch((err) => {
        console.error(err);
        setRows([]);
      });
  }, []);

  // Live filtering and sorting
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let data = rows.filter((r) => {
      if (!q) return true;
      if (searchBy === 'id') return String(r.id).includes(q);
      if (searchBy === 'title') return r.title.toLowerCase().includes(q);
      if (searchBy === 'author') return r.author.toLowerCase().includes(q);
      return true;
    });

    const [key, dir] = sortBy.split('-');
    data.sort((a, b) => {
      let va = a[key];
      let vb = b[key];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return dir === 'asc' ? -1 : 1;
      if (va > vb) return dir === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [rows, query, searchBy, sortBy]);

  const openModal = (type, book) => {
    setSelectedBook(book);
    setModalType(type);
    if (type === 'update') {
      setEditBook({
        title: book.title,
        author: book.author,
        condition: book.condition,
        description: book.description,
        image: book.image,
      });
    }
    if (type === 'qr') {
      QRCode.toDataURL(`${book.id}`).then((url) => setQrData(url));
    }
  };

  const closeModal = () => {
    setSelectedBook(null);
    setModalType(null);
    setQrData('');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setEditBook({ ...editBook, image: reader.result }); // base64 encoded
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateBook = (editBook, id) => {
    fetch('https://13.229.232.223:5000/librarian/book', {
      method: 'PUT',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: id,
        title: editBook.title,
        author: editBook.author,
        condition: editBook.condition || 'GOOD',
        description: editBook.description || '',
        image: editBook.image,
      }),
      credentials: 'include',
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Failed to update book');
        }
        return data;
      })
      .then(() => {
        setSuccess('Book updated successfully!');
        setRows((prev) =>
          prev.map((book) => (book.id === id ? { ...book, ...editBook } : book))
        );
        setSelectedAction((prev) => ({ ...prev, [id]: '' }));
      })
      .catch((err) => setError(err.message))
      .finally(() => {
        alert(`Book updated: ${editBook.title} by ${editBook.author}`);
        closeModal();
      });
  };

  const handleDeleteBook = (id) => {
    fetch('https://13.229.232.223:5000/librarian/book?book_id=' + id, {
      method: 'DELETE',
      mode: 'cors',
      credentials: 'include',
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || data.success === false) {
          throw new Error(data.message || 'Failed to delete book');
        }
        return data;
      })
      .then(() => {
        setSuccess('Book deleted successfully!');
        setRows((prev) => prev.filter((book) => book.id !== id));
        setSelectedAction((prev) => ({ ...prev, [id]: '' }));
      })
      .catch((err) => setError(err.message))
      .finally(() => {
        alert(`Book deleted: ${selectedBook?.id}`);
        closeModal();
      });
  };

  const handlePrintQR = () => window.print();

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

        <div className="flex items-center gap-3 px-5 mb-5">
          <div className="w-12 h-12 rounded-full bg-indigo-700 text-white grid place-items-center font-extrabold">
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
          <button className="text-left bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5">
            Search Books
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate('/AddBook')}
          >
            Add New Book
          </button>
          <button
            className="text-left bg-slate-800/50 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5 hover:bg-slate-700 transition"
            onClick={() => navigate('/AccountSettings')}
          >
            Account settings
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col">
        <header className="flex items-center justify-between px-5 bg-gray-50 shadow-sm sticky top-0 z-10 h-[64px]">
          <h1 className="text-lg font-semibold">Search Books</h1>
          <button
            onClick={logout}
            className="h-9 rounded-lg border border-transparent px-3.5 font-semibold bg-red-500 text-white hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </header>

        <main className="p-6 flex-1">
          {/* Controls */}
          <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Search By
                </label>
                <select
                  value={searchBy}
                  onChange={(e) => setSearchBy(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="id">Book ID</option>
                  <option value="title">Title</option>
                  <option value="author">Author</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  placeholder={`Enter ${searchBy}`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-10 w-64 rounded-md border border-gray-300 px-3 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="id-asc">ID ↑</option>
                  <option value="id-desc">ID ↓</option>
                  <option value="title-asc">Title A–Z</option>
                  <option value="title-desc">Title Z–A</option>
                  <option value="author-asc">Author A–Z</option>
                  <option value="author-desc">Author Z–A</option>
                </select>
              </div>
            </div>
          </section>

          {/* Results */}
          <section className="mt-5">
            <table className="w-full border-collapse bg-white shadow-sm rounded-xl">
              <thead>
                <tr className="bg-gray-100 text-sm text-left">
                  <th className="p-3 border-b">ID</th>
                  <th className="p-3 border-b">Book Title</th>
                  <th className="p-3 border-b">Author</th>
                  <th className="p-3 border-b">Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 text-sm">
                    <td className="p-3 border-b">{row.id}</td>
                    <td className="p-3 border-b">{row.title}</td>
                    <td className="p-3 border-b">{row.author}</td>
                    <td className="p-3 border-b">
                      <select
                        value={selectedAction[row.id] || ''}
                        onChange={(e) => {
                          openModal(e.target.value, row);
                          setSelectedAction((prev) => ({
                            ...prev,
                            [row.id]: '',
                          }));
                        }}
                        className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
                      >
                        <option value="">Action</option>
                        <option value="update">Update Book</option>
                        <option value="delete">Delete Book</option>
                        <option value="qr">Generate QR</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      </div>

      {/* Modal */}
      {modalType && selectedBook && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-lg">
            {modalType === 'update' && (
              <>
                <h2 className="text-lg font-semibold mb-3">Update Book</h2>
                <label className="block text-sm text-gray-600">Title</label>
                <input
                  type="text"
                  value={editBook.title}
                  onChange={(e) =>
                    setEditBook({ ...editBook, title: e.target.value })
                  }
                  className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm"
                />
                <label className="block text-sm text-gray-600">Author</label>
                <input
                  type="text"
                  value={editBook.author}
                  onChange={(e) =>
                    setEditBook({ ...editBook, author: e.target.value })
                  }
                  className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm"
                />
                <label className="block text-sm text-gray-600">Condition</label>
                <select
                  value={editBook.condition || ''}
                  onChange={(e) =>
                    setEditBook({ ...editBook, condition: e.target.value })
                  }
                  className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm"
                >
                  <option value="">Select condition</option>
                  <option value="NEW">New</option>
                  <option value="LIKE_NEW">Like New</option>
                  <option value="VERY_GOOD">Very Good</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                  <option value="WORN">Worn</option>
                  <option value="DAMAGED">Damaged</option>
                  <option value="UNUSABLE">Unusable</option>
                </select>

                <label className="block text-sm text-gray-600">
                  Description
                </label>
                <textarea
                  value={editBook.description}
                  onChange={(e) =>
                    setEditBook({ ...editBook, description: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                  rows={4}
                />

                <label className="block text-sm text-gray-600 mb-1">
                  Book Cover
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
                {editBook.image && (
                  <img
                    src={editBook.image}
                    alt="Preview"
                    className="mt-2 h-40 w-auto rounded-md object-contain border"
                  />
                )}

                <button
                  onClick={() => handleUpdateBook(editBook, selectedBook.id)}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 mt-3"
                >
                  Update Book Info
                </button>
              </>
            )}

            {modalType === 'delete' && (
              <>
                <h2 className="text-lg font-semibold mb-3">Delete Book</h2>
                <p>
                  Are you sure you want to delete{' '}
                  <strong>{selectedBook.title}</strong>?
                </p>
                <div className="mt-4 flex justify-end gap-3">
                  <button
                    onClick={() => handleDeleteBook(selectedBook.id)}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 text-sm"
                  >
                    Confirm
                  </button>
                </div>
              </>
            )}

            {modalType === 'qr' && (
              <>
                <h2 className="text-lg font-semibold mb-3">Book QR Code</h2>
                <div id="qr-print-area" className="flex justify-center my-4">
                  {qrData && <img src={qrData} alt="QR Code" />}
                </div>
                <button
                  onClick={handlePrintQR}
                  className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"
                >
                  Print QR
                </button>
              </>
            )}

            <div className="mt-5 flex justify-end">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBook;

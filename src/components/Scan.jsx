import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Scan = () => {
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

  const [bookId, setBookId] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [bookData, setBookData] = useState(null);

  const [fineModalOpen, setFineModalOpen] = useState(false);
  const [fineAmount, setFineAmount] = useState("");
  const [fineReason, setFineReason] = useState("");

  const [loanHistory, setLoanHistory] = useState([]);
  const [loadingBook, setLoadingBook] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState(null);

  // Keep track of last book id we automatically reset to avoid re-resetting repeatedly
  const [lastAutoResetId, setLastAutoResetId] = useState(null);

  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Helper: fetch book by id (scanned)
  const fetchBook = async (id) => {
    setError(null);
    setLoadingBook(true);
    try {
      const res = await fetch(
        `https://13.229.232.223:5000/book?id=${encodeURIComponent(id)}`,
        {
          method: "GET",
          mode: "cors",
          credentials: "include",
        }
      );
      const data = await res.json();
      const book = data.data?.[0];
      if (!book) {
        setBookData(null);
        setModalOpen(false);
        setError("Book not found");
        return;
      }
      // normalize fields we use
      const normalized = {
        id: book.id,
        title: book.title,
        author: book.author,
        condition: book.condition,
        description: book.description,
        image: book.image,
        on_loan: !!book.on_loan,
        borrower_id: book.borrower_id,
      };
      setBookData(normalized);
      setModalOpen(true);
      // fetch history
      const history = data.data[0].transactions || [];
      // Map/normalize to expected fields (borrower_name, contact, date_loaned, status)
      console.log(history);
      setLoanHistory(history);
      // If book is on loan and we haven't auto-reset this id yet, reset it
      console.log(normalized.on_loan)
      console.log(lastAutoResetId)
      console.log(id)

      if (normalized.on_loan) {
        autoResetLoan(normalized.id);
      }
    } catch (err) {
      console.error(err);
      setError("Error fetching book data");
    } finally {
      setLoadingBook(false);
    }
  };

  // Auto-reset loan (only called if on_loan true and we haven't reset this id yet)
  const autoResetLoan = async (id) => {
    try {
      const res = await fetch(`https://13.229.232.223:5000/librarian/return-book`, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id }),
      });
      // attempt to parse response but don't require it
      await res.json().catch(() => {});
      // update local state so UI reflects the reset
      setBookData((prev) => (prev ? { ...prev, on_loan: false } : prev));
      setLastAutoResetId(id);
      // keep modal open (so librarian can still inspect and issue fines)
      // optionally show a quick notification
      // alert("Loan status auto-reset for scanned book");
    } catch (err) {
      console.error("Failed to auto-reset loan status", err);
      // we don't block the UI; record an error
      setError("Failed to auto-reset loan status");
    }
  };

  // Fetch loan history for a book
  const fetchHistory = async (id) => {
    setLoanHistory([]);
    setLoadingHistory(true);
    try {
      const res = await fetch(
        `https://13.229.232.223:5000/book/history?id=${encodeURIComponent(id)}`,
        {
          method: "GET",
          mode: "cors",
          credentials: "include",
        }
      );
      const data = await res.json();
      // Expecting data.history or data.data depending on API - normalize defensively
      const history = data.history || data.data || [];
      // Map/normalize to expected fields (borrower_name, contact, date_loaned, status)
      const normalized = history.map((h) => ({
        borrower_name:
          h.borrower_name || h.name || h.user_name || h.borrower_id,
        contact: h.contact || h.phone || h.contact_number || h.mobile || "",
        date_loaned:
          h.date_loaned || h.loan_date || h.created_at || h.date || "",
        status: (h.status || h.book_status || "").toString(),
      }));
      setLoanHistory(normalized);
    } catch (err) {
      console.error(err);
      setError("Failed to load loan history");
    } finally {
      setLoadingHistory(false);
    }
  };

  // Effect: watch bookId changes (when user types or scanner enters id)
  useEffect(() => {
    if (!bookId) return;
    const t = setTimeout(() => {
      fetchBook(bookId.trim());
    }, 180); 
    return () => clearTimeout(t);
  }, [bookId]);

  const closeModal = () => {
    setModalOpen(false);
    // keep lastAutoResetId as is so we don't auto-reset again immediately
    setBookId("");
    inputRef.current?.focus();
  };

  const issueFine = async () => {
    if (!bookData?.borrower_id) {
      alert("No borrower information available to issue fine.");
      return;
    }
    try {
      const res = await fetch(`https://13.229.232.223:5000/librarian/fine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        mode: "cors",
        body: JSON.stringify({
          user_id: bookData.borrower_id,
          book_id: bookData.id,
          amount: fineAmount,
          reason: fineReason,
        }),
      });
      await res.json().catch(() => {});
      alert("Fine issued successfully!");
      setFineModalOpen(false);
      // optionally refresh history to show new fine (if API reflects that)
      fetchHistory(bookData.id);
    } catch (err) {
      console.error(err);
      alert("Failed to issue fine");
    }
  };

  // Status pill based on due date and returned status
  const StatusPill = ({ dueDate, returned }) => {
    let statusText = "Unknown";
    let bgClass = "bg-gray-200 text-gray-800";

    if (returned) {
      statusText = "Returned";
      bgClass = "bg-green-500 text-white";
    } else if (dueDate) {
      const currentDate = new Date();
      const due = new Date(dueDate);
      if (currentDate > due) {
        statusText = "Overdue";
        bgClass = "bg-red-500 text-white";
      } else {
        statusText = "On Loan";
        bgClass = "bg-yellow-500 text-white";
      }
    }

    return (
      <span
        className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${bgClass}`}
      >
        {statusText}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 grid grid-cols-1 lg:grid-cols-[260px_1fr]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col bg-slate-900 text-slate-200">
        <div
          className="p-5 flex justify-center"
          onClick={() => navigate("/Home")}
        >
          <img
            src="/logo.png"
            alt="QRead Logo"
            className="h-[60px] w-auto object-contain rounded cursor-pointer hover:opacity-80 transition"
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
          <button className="text-left bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-3 py-2.5">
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
        <header className="flex items-center justify-between px-5 bg-gray-50 shadow-sm sticky top-0 z-10 h-[64px]">
          <h1 className="text-lg font-semibold">QR Scanner</h1>
          <button
            onClick={logout}
            className="h-9 rounded-lg border border-transparent px-3.5 font-semibold bg-red-500 text-white hover:bg-red-600 transition"
          >
            Log Out
          </button>
        </header>

        <main className="p-6 flex-1">
          <section className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-start flex-col gap-4">
            <div className="w-full flex items-center gap-4">
              <div className="flex-1">
                <label className="text-gray-600 font-medium">Book ID:</label>
                <input
                  type="text"
                  ref={inputRef}
                  value={bookId}
                  onChange={(e) => setBookId(e.target.value)}
                  className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                  placeholder="Scan or enter Book ID"
                />
                {loadingBook && (
                  <div className="text-xs text-slate-500 mt-1">
                    Loading book...
                  </div>
                )}
                {error && (
                  <div className="text-xs text-red-600 mt-1">{error}</div>
                )}
              </div>
            </div>

            <div className="w-full mt-2">
              <h3 className="text-sm font-semibold mb-2">Loan History</h3>
              <div className="border border-gray-200 rounded-md p-2 max-h-[220px] overflow-y-auto bg-gray-50">
                {loadingHistory ? (
                  <div className="text-xs text-slate-500">
                    Loading history...
                  </div>
                ) : loanHistory.length === 0 ? (
                  <div className="text-xs text-slate-500">
                    No loan history available for this book.
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-500">
                        <th className="py-2 px-2" colSpan={5}>
                          Book Title:{" "}
                          <span className="font-medium">
                            {bookData?.title || "-"}
                          </span>
                        </th>
                      </tr>
                      <tr className="text-left text-xs text-slate-500 border-t border-gray-200">
                        <th className="py-2 px-2">Borrower</th>
                        <th className="py-2 px-2">Date of Loan</th>
                        <th className="py-2 px-2">Due Date</th>
                        <th className="py-2 px-2">Contact</th>
                        <th className="py-2 px-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loanHistory.map((h, idx) => (
                        <tr
                          key={idx}
                          className="border-t border-transparent hover:bg-white"
                        >
                          <td className="py-2 px-2 align-top">
                            {h.borrower || "-"}
                          </td>
                          <td className="py-2 px-2 align-top">
                            {h.date
                              ? new Date(h.date).toLocaleDateString()
                              : "-"}
                          </td>
                          <td className="py-2 px-2 align-top">
                            {h.due ? new Date(h.due).toLocaleDateString() : "-"}
                          </td>
                          <td className="py-2 px-2 align-top">
                            {h.contact || "-"}
                          </td>
                          <td className="py-2 px-2 align-top">
                            <StatusPill
                              dueDate={h.due}
                              returned={!bookData.on_loan}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* Book Info Modal */}
      {modalOpen && bookData && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[500px] max-h-[80vh] shadow-lg overflow-y-auto">
            <h2 className="text-lg font-semibold mb-3">Book Information</h2>

            {bookData.image && (
              <div className="flex justify-center mb-4">
                <img
                  src={bookData.image}
                  alt={bookData.title}
                  className="h-40 w-auto object-contain rounded-md shadow-sm"
                />
              </div>
            )}

            <label className="block text-sm text-gray-600">ID</label>
            <input
              type="text"
              value={bookData.id}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
            />
            <label className="block text-sm text-gray-600">Title</label>
            <input
              type="text"
              value={bookData.title}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
            />
            <label className="block text-sm text-gray-600">Author</label>
            <input
              type="text"
              value={bookData.author}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
            />
            <label className="block text-sm text-gray-600">Condition</label>
            <input
              type="text"
              value={bookData.condition || ""}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
            />
            <label className="block text-sm text-gray-600">Description</label>
            <textarea
              value={bookData.description || ""}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
              rows={1}
            />
            <label className="block text-sm text-gray-600">Loan Status</label>
            <div className="w-full mb-3 mt-1">
              <StatusPill
                dueDate={bookData.due_date} // make sure this comes from your API
                returned={!bookData.on_loan} // false if still on loan
              />
            </div>

            <div className="mt-5 flex justify-between items-center">
              {/* Left: Reset Loan Status (manual as fallback) */}
              <button
                onClick={async () => {
                  try {
                    const res = await fetch(
                      `https://13.229.232.223:5000/librarian/book`,
                      {
                        method: "PUT",
                        mode: "cors",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                          id: bookData.id,
                          on_loan: false,
                        }),
                        credentials: "include",
                      }
                    );
                    await res.json().catch(() => {});
                    setBookData((prev) => ({ ...prev, on_loan: false }));
                    alert("Loan status reset successfully!");
                    // Refresh history if necessary
                    fetchHistory(bookData.id);
                  } catch (err) {
                    console.error(err);
                    alert("Failed to reset loan status");
                  }
                }}
                className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm"
              >
                Reset Loan Status
              </button>

              <button
                onClick={() => setFineModalOpen(true)}
                className={`px-4 py-2 rounded-lg text-white text-sm font-semibold bg-red-500 hover:bg-red-600`}
              >
                Issue Fine
              </button>

              {/* Right: Close */}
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

      {/* Fine Modal */}
      {fineModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-lg">
            <h2 className="text-lg font-semibold mb-3">Reason for fine</h2>

            <label className="block text-sm text-gray-600">Borrower ID</label>
            <input
              type="text"
              value={bookData?.borrower_id || ""}
              readOnly
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-gray-100"
            />

            <label className="block text-sm text-gray-600">Reason</label>
            <select
              value={fineReason}
              onChange={(e) => setFineReason(e.target.value)}
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm bg-white"
            >
              <option value="" disabled hidden>
                Select reason
              </option>
              <option value="Book overdue">Book overdue</option>
              <option value="Damaged book">Damaged book</option>
              <option value="Lost book">Lost book</option>
            </select>

            <label className="block text-sm text-gray-600">Amount ($)</label>
            <input
              type="number"
              value={fineAmount}
              onChange={(e) => setFineAmount(e.target.value)}
              className="w-full mb-3 mt-1 rounded-md border px-3 py-2 text-sm"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setFineModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={issueFine}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm"
              >
                Notify borrower
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scan;

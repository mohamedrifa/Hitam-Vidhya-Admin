import React, { useMemo, useState, useEffect } from "react";
import InstructorModal from "./InstructorModal";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const emptyForm = {
  name: "",
  email: "",
  mobile: "",
  expertise: [], // array of {id, name}
};

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  // modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null or instructor object

  // confirm delete dialog state
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    id: null,
    name: "",
  });
  const [deleting, setDeleting] = useState(false);

  // lock scroll on modal
  useEffect(() => {
    const lock = modalOpen || confirmDelete.open;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [modalOpen, confirmDelete.open]);

  // Close confirm dialog on Esc
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && confirmDelete.open && !deleting) {
        closeConfirm();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDelete.open, deleting]);

  // ---- Helpers ----
  const toExpertise = (courses) => {
    if (!Array.isArray(courses)) return [];
    // If populated: course is object with {_id, name}, otherwise it's an id string
    return courses.map((c) => {
      if (c && typeof c === "object") {
        return {
          id: c._id || c.id,
          name: c.name || c.title || c.courseName || String(c._id || c.id),
        };
      }
      // fallback: just show id as label
      return { id: c, name: String(c) };
    });
  };

  const normalizeInstructor = (doc) => ({
    id: doc._id || doc.id,
    name: doc.name,
    email: doc.email,
    mobile: doc.mobile || "", // not in schema; safe default
    expertise: toExpertise(doc.courses),
  });

  // ---- Fetch all instructors (no pagination) ----
  const fetchInstructors = async () => {
    try {
      setLoading(true);
      // Try withCourses=true so server can optionally populate('courses', 'name')
      const res = await axios.get(`${API_URL}/instructors/all`, {
        params: { withCourses: "true" },
      });
      const items = Array.isArray(res.data?.data) ? res.data.data : [];
      setInstructors(items.map(normalizeInstructor));
    } catch (e) {
      // Fallback: plain GET (in case server ignores/blocks query)
      try {
        const res2 = await axios.get(`${API_URL}/instructors/all`);
        const items2 = Array.isArray(res2.data?.data) ? res2.data.data : [];
        setInstructors(items2.map(normalizeInstructor));
      } catch (err) {
        console.error("Failed to load instructors:", err?.message || err);
        setInstructors([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return instructors;
    return instructors.filter((i) =>
      [i.name, i.email, i.mobile]
        .map((v) => String(v || "").toLowerCase())
        .some((v) => v.includes(k))
    );
  }, [q, instructors]);

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  // After modal save (create or edit), refresh list & close modal
  const handleSave = async () => {
    await fetchInstructors();
    closeModal();
  };

  // ----- Delete confirmation flow -----
  function requestDelete(row) {
    setConfirmDelete({ open: true, id: row.id, name: row.name || "" });
  }

  function closeConfirm() {
    if (deleting) return; // prevent closing while in-flight
    setConfirmDelete({ open: false, id: null, name: "" });
  }

  async function handleConfirmDelete() {
    if (!confirmDelete.id) return;
    try {
      setDeleting(true);
      await axios.delete(`${API_URL}/instructors/delete/${confirmDelete.id}`);
      setInstructors((prev) => prev.filter((x) => x.id !== confirmDelete.id));
      closeConfirm();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#018002]">Manage Instructors</h1>
        <p className="text-sm text-gray-600">Add, edit, and manage instructors.</p>
      </header>

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md w-full">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search instructors…"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 shadow-sm focus:outline-none focus:ring-4 focus:ring-[#f5c600]/30"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5f37ef] to-[#018002] px-4 py-2.5 text-white shadow hover:opacity-95"
        >
          + Add Instructor
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50/50">
            <tr className="text-left text-xs font-semibold uppercase text-gray-500">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Mobile</th>
              <th className="px-4 py-3">Expertise</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  Loading instructors…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  No instructors found.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{row.name}</td>
                  <td className="px-4 py-3">{row.email}</td>
                  <td className="px-4 py-3">{row.mobile}</td>
                  <td className="px-4 py-3">
                    {(row.expertise || [])
                      .slice(0, 2)
                      .map((c) => (
                        <span
                          key={c.id}
                          className="mr-1 mb-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700"
                        >
                          {c.name || c.id}
                        </span>
                      ))}
                    {(row.expertise || []).length > 2 && (
                      <span className="text-xs text-gray-500 ml-1">
                        +{row.expertise.length - 2} more
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(row)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 hover:bg-gray-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => requestDelete(row)}
                        className="rounded-lg bg-red-50 px-3 py-1.5 text-red-600 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* POPUP MODAL: fetches courses itself, handles create/edit API, then calls onSave to refresh */}
      <InstructorModal
        open={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        initialData={editing || emptyForm}
        title={editing ? "Edit Instructor" : "Register Instructor"}
      />

      {/* Confirm Delete Dialog */}
      {confirmDelete.open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeConfirm}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b">
              <h3 className="text-lg font-semibold">Delete Instructor</h3>
            </div>

            <div className="px-5 py-4 space-y-2">
              <p className="text-sm text-gray-700">
                Are you sure you want to delete{" "}
                <span className="font-medium">
                  {confirmDelete.name || "this instructor"}
                </span>
                ?
              </p>
              <p className="text-xs text-gray-500">This action cannot be undone.</p>
            </div>

            <div className="px-5 py-3 border-t flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeConfirm}
                disabled={deleting}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

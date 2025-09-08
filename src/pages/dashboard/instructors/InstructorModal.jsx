import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
});

export default function InstructorModal({
  open,
  onClose,
  onSave,
  initialData,
  title = "Register Instructor",
}) {
  // form with safe defaults so first render doesn't crash
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    expertise: [],
  });

  const [courseSearch, setCourseSearch] = useState("");
  const [category, setCategory] = useState("all"); // all | IT | NON IT
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  // password ui state
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const searchDebounce = useRef(null);

  // detect edit mode
  const isEdit = Boolean(initialData?.id || initialData?._id);

  // Password generator (10 chars, includes all sets)
  function generatePassword(len = 10) {
    const lowers = "abcdefghijklmnopqrstuvwxyz";
    const uppers = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const digits = "0123456789";
    const symbols = "!@#$%^&*()-_=+[]{};:,.?/|~";
    const all = lowers + uppers + digits + symbols;
    const pick = (s) => s[Math.floor(Math.random() * s.length)];
    const req = [pick(lowers), pick(uppers), pick(digits), pick(symbols)];
    const rest = Array.from({ length: Math.max(0, len - req.length) }, () => pick(all));
    const arr = [...req, ...rest];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join("");
  }

  // --- helper: map expertise -> course IDs ---
  const idsFromExpertise = (arr = []) =>
    arr.map((x) => (typeof x === "object" ? x.id : x)).filter(Boolean);

  // sync initial data when opening
  useEffect(() => {
    setForm({
      name: initialData?.name || "",
      email: initialData?.email || "",
      mobile: initialData?.mobile || "",
      password: "", // never preload
      expertise: (initialData?.expertise || []).map((c) => ({
        id: c.id || c._id || c,
        name: c.name || c.title || "",
      })),
    });
    setShowPassword(false);
    setCopied(false);
  }, [initialData, open]);

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // fetch ALL courses when open/search/category changes (debounced)
  useEffect(() => {
    if (!open) return;

    const runFetch = async () => {
      try {
        setLoading(true);
        const params = {
          search: courseSearch || undefined,
          category: category === "all" ? undefined : category,
        };
        const res = await api.get("/courses", { params });

        const raw = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const normalized = raw
          .map((c) => ({
            id: c.id || c._id,
            name: c.name || c.title || c.courseName,
            category: c.category || c.type || "IT",
          }))
          .filter((c) => c.id && c.name);

        setCourses(normalized);
      } catch (err) {
        console.error("Failed to fetch courses:", err?.message || err);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(runFetch, 350);
    return () => clearTimeout(searchDebounce.current);
  }, [open, courseSearch, category]);

  const selectedIds = useMemo(
    () => new Set((form.expertise || []).map((c) => c.id)),
    [form]
  );

  const toggleCourse = (course) => {
    setForm((f) => {
      const exists = (f.expertise || []).some((c) => c.id === course.id);
      return exists
        ? { ...f, expertise: f.expertise.filter((c) => c.id !== course.id) }
        : { ...f, expertise: [...(f.expertise || []), { id: course.id, name: course.name }] };
    });
  };

  const copyPassword = async () => {
    try {
      if (!form.password) return;
      await navigator.clipboard.writeText(form.password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      alert("Password copied to clipboard");
    } catch (e) {
      console.error("copy failed", e);
    }
  };

  // ---------- MERGED CREATE + EDIT LOGIC ----------
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return alert("Name and Email are required");

    const courseIds = idsFromExpertise(form.expertise);
    const id = initialData?._id || initialData?.id;

    try {
      if (isEdit && id) {
        // EDIT MODE -> PATCH /instructors/:id
        const body = {
          name: form.name,
          email: form.email,
          profilePic: "",        
          mobile: form.mobile,      // add a field in UI if you need
          courses: courseIds,          // IDs only
          ...(form.password ? { password: form.password } : {}), // optional change
        };

        await api.patch(`/instructors/update/${id}`, body);
        alert("Instructor updated");
      } else {
        // CREATE MODE -> POST /instructors/add
        const body = {
          name: form.name,
          email: form.email,
          profilePic: "",
          mobile: form.mobile,
          courses: courseIds,
          // password required on create: use entered or auto-generate
          password: form.password,
        };

        await api.post(`/instructors/add`, body);
        alert("Instructor added");
      }

      // Let parent refresh the table / state if it wants
      if (typeof onSave === "function") onSave();
      onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        (isEdit ? "Failed to update instructor" : "Failed to add instructor");
      alert(msg);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-2 sm:p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-3xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b">
          <h3 className="text-lg sm:text-xl font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-2 hover:bg-gray-100"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" stroke="currentColor" fill="none">
              <path strokeWidth="2" strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Body (scrollable) */}
        <div className="px-4 sm:px-6 py-4 overflow-y-auto">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter full name"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@domain.com"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">mobile</label>
              <input
                value={form.mobile || ""}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="9876543210"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {/* Password field is hidden in edit mode */}
            {!isEdit && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  Password <span className="text-gray-400">(optional)</span>
                </label>
                <div className="mt-1 flex items-stretch gap-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password || ""}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Auto-generate or type"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, password: generatePassword(10) }))}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50"
                    title="Generate 10-character password"
                  >
                    Generate
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50"
                    title={showPassword ? "Hide" : "Show"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    disabled={!form.password}
                    onClick={copyPassword}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
                    title="Copy to clipboard"
                  >
                    Copy
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Generates a 10-character password with upper, lower, digits, and symbols.
                  {copied && <span className="ml-2 text-emerald-600">Copied!</span>}
                </p>
              </div>
            )}

            {/* Expertise selector */}
            <div className="md:col-span-2">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <label className="block text-sm font-medium text-gray-700">
                  Expertise (choose courses)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search courses…"
                    className="w-60 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-[#f5c600]/30"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm"
                  >
                    <option value="all">All</option>
                    <option value="IT">IT</option>
                    <option value="NON IT">NON IT</option>
                  </select>
                </div>
              </div>

              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {loading && courses.length === 0 ? (
                  <div className="text-sm text-gray-500 p-3">Loading courses…</div>
                ) : courses.length === 0 ? (
                  <div className="text-sm text-gray-500 p-3">No courses found.</div>
                ) : (
                  courses.map((c) => {
                    const checked = selectedIds.has(c.id);
                    return (
                      <label
                        key={c.id}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer ${
                          checked ? "border-[#018002] bg-[#f5c600]/10" : "border-gray-200"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCourse(c)}
                          className="rounded"
                        />
                        <span className="text-sm">
                          {c.name}{" "}
                          <span className="ml-1 text-xs text-gray-500">({c.category})</span>
                        </span>
                      </label>
                    );
                  })
                )}
              </div>

              {form.expertise?.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500">
                    Selected: <strong>{form.expertise.length}</strong>
                  </p>
                  <div className="mt-1">
                    {form.expertise.map((c) => (
                      <span
                        key={c.id}
                        className="mr-1 mb-1 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700"
                      >
                        {c.name || c.id}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#018002] px-4 py-2 text-white hover:bg-[#017002]"
          >
            {isEdit ? "Save Changes" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import Cookies from "js-cookie";

// If you already have VITE_API_URL, this will use it; else fallback.
const API_URL =
  import.meta.env.VITE_API_URL || process.env.API_URL || "http://localhost:5000";

/** Small badge style helper */
function badgeClass(color) {
  const base =
    "inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full";
  const map = {
    green: `${base} bg-green-100 text-green-700`,
    yellow: `${base} bg-yellow-100 text-yellow-700`,
    red: `${base} bg-red-100 text-red-700`,
    gray: `${base} bg-gray-100 text-gray-700`,
    indigo: `${base} bg-indigo-100 text-indigo-700`,
    blue: `${base} bg-blue-100 text-blue-700`,
  };
  return map[color] || map.gray;
}

// --- Helpers to work with the backend response (getAdminStudents) ---
//
// Backend shape per student (trimmed):
// {
//   _id, name, email, mobile, gender, isVerified, joinedAt,
//   enrollments: [
//     {
//       _id, courseId, paymentId, paymentStatus, paymentTypeLabel, amountPaid, enrolledAt,
//       course: { _id, name, fees, ... },
//       paymentProgress: {
//         paymentType, totalAmount, totalPaid, balanceAmount, ...
//       }
//     }, ...
//   ],
//   totals: { totalCourses, totalPaid, totalBalance }
// }

const getEnrollments = (s) => Array.isArray(s?.enrollments) ? s.enrollments : [];

const deriveCourseName = (en) =>
  en?.course?.name || en?.courseId || "Unknown Course";

const getAllStudentCourses = (s) =>
  getEnrollments(s).map(deriveCourseName).filter(Boolean);

const getStudentPaymentTypes = (s) => {
  // prefer normalized type from paymentProgress.paymentType (full | emi)
  const set = new Set(
    getEnrollments(s)
      .map((e) => e?.paymentProgress?.paymentType || e?.paymentTypeLabel)
      .filter(Boolean)
      .map((x) => (x === "full" ? "fully paid" : x)) // normalize
  );
  return Array.from(set);
};

const getStudentPaymentStatuses = (s) => {
  // use enrolledCourse-level status if present; otherwise infer from balance
  const vals = [];
  getEnrollments(s).forEach((e) => {
    if (e?.paymentStatus) {
      vals.push(e.paymentStatus);
    } else {
      const bal = Number(e?.paymentProgress?.balanceAmount ?? 0);
      const paid = Number(e?.paymentProgress?.totalPaid ?? 0);
      if (bal <= 0 && paid > 0) vals.push("paid");
      else if (paid === 0) vals.push("pending");
      else vals.push("partial");
    }
  });
  return Array.from(new Set(vals));
};

const totalAmountPaid = (s) =>
  Number(s?.totals?.totalPaid ?? 0) ||
  getEnrollments(s).reduce(
    (sum, e) => sum + (Number(e?.paymentProgress?.totalPaid) || 0),
    0
  );

export default function AdminStudentsPage() {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // data + server meta
  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 50, total: 0, hasMore: false });

  // UI state
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // client filters (multi)
  const [selectedCourses, setSelectedCourses] = useState([]); // course names
  const [paymentTypes, setPaymentTypes] = useState([]); // ["fully paid","emi"]
  const [paymentStatuses, setPaymentStatuses] = useState([]); // ["paid","pending","failed","partial"]

  // Detail modal
  const [openDetail, setOpenDetail] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);

  // Client-side pagination (table view)
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // --- Fetch from backend (always ask for 50 per page) ---
  const fetchStudents = async (overrides = {}) => {
    setLoading(true);
    setErr("");

    try {
      const params = {
        // Pass search to backend to reduce payload early (optional)
        q: search || undefined,
        // NOTE: backend supports courseName (single). We keep multi-course filtering client-side.
        sort: "recent",
        page: overrides.page || meta.page || 1,
        limit: 50, // ← as requested
      };
      const token = Cookies.get('token');

      const { data } = await axios.get(`${API_URL}/enrol/all-students`, { 
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const { students: s, page: p, limit, total, hasMore } = data || {
        students: [],
        page: 1,
        limit: 50,
        total: 0,
        hasMore: false,
      };

      setStudents(Array.isArray(s) ? s : []);
      setMeta({ page: p || 1, limit: limit || 50, total: total || 0, hasMore: !!hasMore });
    } catch (e) {
      console.error("Failed to load students", e);
      setErr(
        e?.response?.data?.message ||
          e?.response?.data?.error ||
          e?.message ||
          "Failed to load students"
      );
      setStudents([]);
      setMeta({ page: 1, limit: 50, total: 0, hasMore: false });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Build filter options from current data (course names) ---
  const courseOptions = useMemo(() => {
    const set = new Set();
    students.forEach((s) => {
      getEnrollments(s).forEach((e) => set.add(deriveCourseName(e)));
    });
    return Array.from(set).sort();
  }, [students]);

  // --- Client-side filtering (multi-course, multi type/status) ---
  const filtered = useMemo(() => {
    let rows = students;

    // search (client) in addition to backend q
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter((s) => {
        const bag = [
          s?.name,
          s?.email,
          s?.mobile,
          ...(getAllStudentCourses(s) || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return bag.includes(q);
      });
    }

    // course filter (multi)
    if (selectedCourses.length > 0) {
      rows = rows.filter((s) => {
        const studentCourses = new Set(getAllStudentCourses(s));
        return selectedCourses.some((c) => studentCourses.has(c));
      });
    }

    // payment type filter (multi)
    if (paymentTypes.length > 0) {
      rows = rows.filter((s) => {
        const st = new Set(getStudentPaymentTypes(s));
        return paymentTypes.some((p) => st.has(p));
      });
    }

    // payment status filter (multi) (supports "partial" too)
    if (paymentStatuses.length > 0) {
      rows = rows.filter((s) => {
        const st = new Set(getStudentPaymentStatuses(s));
        return paymentStatuses.some((p) => st.has(p));
      });
    }

    return rows;
  }, [students, search, selectedCourses, paymentTypes, paymentStatuses]);

  // --- Client-side pagination of filtered rows for the table ---
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  // Reset table page when filters/search change
  useEffect(() => {
    setPage(1);
  }, [search, selectedCourses, paymentTypes, paymentStatuses]);

  // --- Export filtered rows to Excel ---
  const handleExport = () => {
    const rows = filtered.map((s) => {
      const courses = getAllStudentCourses(s).join(", ");
      const types = getStudentPaymentTypes(s).join(", ");
      const statuses = getStudentPaymentStatuses(s).join(", ");
      return {
        Name: s?.name || "",
        Email: s?.email || "",
        Mobile: s?.mobile || "",
        Gender: s?.gender || "",
        "Courses Enrolled": courses,
        "Payment Types": types,
        "Payment Statuses": statuses,
        "Total Amount Paid": totalAmountPaid(s),
        "Joined At": s?.joinedAt ? new Date(s.joinedAt).toLocaleString() : "",
        Verified: s?.isVerified ? "Yes" : "No",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, "students_filtered.xlsx");
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedCourses([]);
    setPaymentTypes([]);
    setPaymentStatuses([]);
  };

  const openStudent = (s) => {
    setCurrentStudent(s);
    setOpenDetail(true);
  };

  const closeStudent = () => {
    setOpenDetail(false);
    setCurrentStudent(null);
  };

  // --- UI ---
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-green-600">Students</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Manage enrolled students, filter by course or payment, and export to Excel.
          </p>
          {!!meta?.total && (
            <p className="text-xs text-slate-400 mt-1">
              Server: page {meta.page} · limit {meta.limit} · total {meta.total}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FunnelIcon className="h-5 w-5" />
            Filters
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, mobile, or course..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchStudents({ page: 1 })}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowPathIcon className={`h-5 w-5 ${loading ? "animate-spin" : ""}`} />
              Refresh (server)
            </button>

            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowPathIcon className="h-5 w-5" />
              Reset (client)
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Courses */}
            <div className="border border-slate-200 rounded-xl p-3">
              <p className="text-sm font-semibold text-slate-700 mb-2">Courses</p>
              <div className="max-h-40 overflow-auto pr-1">
                {courseOptions.length === 0 && (
                  <p className="text-sm text-slate-500">No courses found.</p>
                )}
                {courseOptions.map((c) => {
                  const checked = selectedCourses.includes(c);
                  return (
                    <label key={c} className="flex items-center gap-2 py-1">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedCourses((prev) =>
                            e.target.checked
                              ? [...prev, c]
                              : prev.filter((x) => x !== c)
                          )
                        }
                      />
                      <span className="text-sm text-slate-700">{c}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Payment Type */}
            <div className="border border-slate-200 rounded-xl p-3">
              <p className="text-sm font-semibold text-slate-700 mb-2">Payment Type</p>
              {["fully paid", "emi"].map((t) => {
                const checked = paymentTypes.includes(t);
                return (
                  <label key={t} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      checked={checked}
                      onChange={(e) =>
                        setPaymentTypes((prev) =>
                          e.target.checked
                            ? [...prev, t]
                            : prev.filter((x) => x !== t)
                        )
                      }
                    />
                    <span className="text-sm text-slate-700 capitalize">{t}</span>
                  </label>
                );
              })}
            </div>

            {/* Payment Status */}
            <div className="border border-slate-200 rounded-xl p-3">
              <p className="text-sm font-semibold text-slate-700 mb-2">Payment Status</p>
              {["paid", "pending", "partial", "failed"].map((t) => {
                const checked = paymentStatuses.includes(t);
                return (
                  <label key={t} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      checked={checked}
                      onChange={(e) =>
                        setPaymentStatuses((prev) =>
                          e.target.checked
                            ? [...prev, t]
                            : prev.filter((x) => x !== t)
                        )
                      }
                    />
                    <span className="text-sm text-slate-700 capitalize">{t}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Contact
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Courses
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Payment Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  Total Paid
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {loading && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                    Loading students…
                  </td>
                </tr>
              )}

              {!loading && err && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-rose-600">
                    {err}
                  </td>
                </tr>
              )}

              {!loading && !err && paged.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                    No students found.
                  </td>
                </tr>
              )}

              {!loading &&
                !err &&
                paged.map((s) => {
                  const courses = getAllStudentCourses(s);
                  const types = getStudentPaymentTypes(s);
                  const statuses = getStudentPaymentStatuses(s);
                  const paid = totalAmountPaid(s);

                  return (
                    <tr key={s?._id || `${s?.email}-${Math.random()}`}>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-slate-800">
                            {s?.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            Joined{" "}
                            {s?.joinedAt
                              ? new Date(s.joinedAt).toLocaleDateString()
                              : "-"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="text-sm text-slate-700">{s?.email}</span>
                          <span className="text-xs text-slate-500">{s?.mobile}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {courses.length === 0 && (
                            <span className={badgeClass("gray")}>No courses</span>
                          )}
                          {courses.map((c) => (
                            <span key={c} className={badgeClass("blue")}>
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {types.length === 0 && (
                            <span className={badgeClass("gray")}>-</span>
                          )}
                          {types.map((t) => (
                            <span key={t} className={badgeClass("indigo")}>
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {statuses.length === 0 && (
                            <span className={badgeClass("gray")}>-</span>
                          )}
                          {statuses.map((st) => (
                            <span
                              key={st}
                              className={
                                st === "paid"
                                  ? badgeClass("green")
                                  : st === "pending"
                                  ? badgeClass("yellow")
                                  : st === "partial"
                                  ? badgeClass("indigo")
                                  : badgeClass("red")
                              }
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-semibold text-slate-800">
                          ₹{paid}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openStudent(s)}
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <EyeIcon className="h-5 w-5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* Client-side Pagination */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200">
            <p className="text-sm text-slate-600">
              Showing{" "}
              <span className="font-semibold">
                {(page - 1) * pageSize + 1}
              </span>
              –
              <span className="font-semibold">
                {Math.min(page * pageSize, filtered.length)}
              </span>{" "}
              of <span className="font-semibold">{filtered.length}</span>
            </p>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50"
              >
                Prev
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Drawer/Modal */}
      {openDetail && currentStudent && (
        <div className="fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/30" onClick={closeStudent} />
          <div className="absolute right-0 top-0 h-full w-full max-w-xl bg-white shadow-xl border-l border-slate-200 p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-800">Student Details</h2>
              <button
                onClick={closeStudent}
                className="rounded-lg border border-slate-200 bg-white p-2 hover:bg-slate-50"
              >
                <XMarkIcon className="h-5 w-5 text-slate-600" />
              </button>
            </div>

            <section className="space-y-1 mb-6">
              <p className="text-lg font-bold text-slate-900">{currentStudent?.name}</p>
              <p className="text-sm text-slate-600">{currentStudent?.email}</p>
              <p className="text-sm text-slate-600">{currentStudent?.mobile}</p>
              <p className="text-xs text-slate-500">
                Joined:{" "}
                {currentStudent?.joinedAt
                  ? new Date(currentStudent.joinedAt).toLocaleString()
                  : "-"}
              </p>
              <div>
                {currentStudent?.isVerified ? (
                  <span className={badgeClass("green")}>Verified</span>
                ) : (
                  <span className={badgeClass("gray")}>Not Verified</span>
                )}
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">
                Courses & Payments
              </h3>
              <div className="space-y-3">
                {getEnrollments(currentStudent).length === 0 && (
                  <div className="rounded-xl border border-slate-200 p-3 text-sm text-slate-600">
                    No enrollments found.
                  </div>
                )}

                {getEnrollments(currentStudent).map((e) => {
                  const courseName = deriveCourseName(e);
                  const payType =
                    e?.paymentProgress?.paymentType === "full"
                      ? "fully paid"
                      : e?.paymentProgress?.paymentType || e?.paymentTypeLabel || "-";
                  const status =
                    e?.paymentStatus ||
                    (Number(e?.paymentProgress?.balanceAmount ?? 0) <= 0
                      ? "paid"
                      : Number(e?.paymentProgress?.totalPaid ?? 0) === 0
                      ? "pending"
                      : "partial");

                  return (
                    <div
                      key={e?._id || Math.random()}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800">
                          {courseName}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className={badgeClass("indigo")}>{payType}</span>
                          <span
                            className={
                              status === "paid"
                                ? badgeClass("green")
                                : status === "pending"
                                ? badgeClass("yellow")
                                : status === "partial"
                                ? badgeClass("indigo")
                                : badgeClass("red")
                            }
                          >
                            {status}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                        <div className="rounded-lg bg-slate-50 p-2">
                          <p className="text-xs text-slate-500">Payment ID</p>
                          <p className="font-medium text-slate-800 break-all">
                            {e?.paymentId || e?.paymentProgress?.paymentId || "-"}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-2">
                          <p className="text-xs text-slate-500">Total Paid</p>
                          <p className="font-semibold text-slate-800">
                            ₹{Number(e?.paymentProgress?.totalPaid ?? e?.amountPaid ?? 0)}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-2">
                          <p className="text-xs text-slate-500">Balance</p>
                          <p className="text-slate-800">
                            ₹{Number(e?.paymentProgress?.balanceAmount ?? 0)}
                          </p>
                        </div>
                        <div className="rounded-lg bg-slate-50 p-2">
                          <p className="text-xs text-slate-500">Enrolled At</p>
                          <p className="text-slate-800">
                            {e?.enrolledAt
                              ? new Date(e.enrolledAt).toLocaleString()
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-center justify-between pt-2">
                  <p className="text-sm text-slate-600">Total Paid (all courses)</p>
                  <p className="text-sm font-semibold text-slate-900">
                    ₹{totalAmountPaid(currentStudent)}
                  </p>
                </div>
              </div>
            </section>

            {/* Basic profile section (optional details shown if exist) */}
            <section className="mb-10">
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Profile</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-xs text-slate-500">Gender</p>
                  <p className="text-slate-800">{currentStudent?.gender || "-"}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <p className="text-xs text-slate-500">DOB</p>
                  <p className="text-slate-800">
                    {currentStudent?.dob
                      ? new Date(currentStudent.dob).toLocaleDateString()
                      : "-"}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AddResearchModal, { RESEARCH_TYPES } from "@/components/AddResearchModal";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/api";

const iconBtn =
    "ds-press w-11 h-11 inline-flex items-center justify-center rounded-[var(--ds-radius-control)] hover:bg-[var(--ds-surface-muted)] transition-colors";

export default function ResearchPage() {
    const { isAdmin } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [type, setType] = useState("All");
    const [field, setField] = useState("All");
    const [year, setYear] = useState("All");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        let cancelled = false;
        apiFetch("/api/research")
            .then((data) => {
                if (!cancelled) setItems(data);
            })
            .catch((err) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const fieldList = Array.from(new Set(items.map((r) => r.field).filter(Boolean))).sort();
    const yearList = Array.from(new Set(items.map((r) => r.year))).sort((a, b) => b - a);

    const q = search.trim().toLowerCase();
    const filtered = items.filter((r) => {
        if (type !== "All" && r.type !== type) return false;
        if (field !== "All" && r.field !== field) return false;
        if (year !== "All" && String(r.year) !== year) return false;
        if (!q) return true;
        return [r.title, r.abstract, r.field, ...r.lecturers, ...r.students, ...r.keywords]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q);
    });

    const resetFilters = () => {
        setSearch("");
        setType("All");
        setField("All");
        setYear("All");
    };

    const openAdd = () => {
        if (!isAdmin) return;
        setEditingItem(null);
        setIsModalOpen(true);
    };
    const openEdit = (item) => {
        if (!isAdmin) return;
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const handleSave = async (payload) => {
        if (!isAdmin) return;
        if (editingItem) {
            const saved = await apiFetch(`/api/research/${editingItem.id}`, { method: "PUT", body: payload });
            setItems((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        } else {
            const saved = await apiFetch("/api/research", { method: "POST", body: payload });
            setItems((prev) => [saved, ...prev].sort((a, b) => b.year - a.year));
        }
    };

    const handleDelete = async (item) => {
        if (!isAdmin) return;
        if (!window.confirm(`Delete "${item.title}"?`)) return;
        try {
            await apiFetch(`/api/research/${item.id}`, { method: "DELETE" });
            setItems((prev) => prev.filter((r) => r.id !== item.id));
        } catch (err) {
            alert(err.message);
        }
    };

    const selectClass =
        "min-h-[44px] px-3 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] text-sm";

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 space-y-8">
            <header className="space-y-2">
                <h1 className="ds-heading text-3xl sm:text-4xl font-bold text-[var(--ds-text)]">Research</h1>
                <p className="ds-prose text-[var(--ds-text-muted)]">
                    Research results by lecturers and students of the Beemind Lab: journal articles, conference
                    papers, final projects, and reports.
                </p>
            </header>

            {/* Pencarian + filter */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="relative w-full max-w-md">
                        <label htmlFor="research-search" className="sr-only">
                            Search research
                        </label>
                        <svg
                            aria-hidden="true"
                            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ds-text-muted)]"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            id="research-search"
                            name="q"
                            type="search"
                            autoComplete="off"
                            placeholder="Search by title, author, or keyword…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full min-h-[44px] pl-10 pr-4 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] placeholder:text-[var(--ds-text-muted)] text-sm"
                        />
                    </div>
                    {!loading && !error && (
                        <p className="text-sm text-[var(--ds-text-muted)] tabular-nums" aria-live="polite">
                            {filtered.length} of {items.length}
                        </p>
                    )}
                    {isAdmin && (
                        <button
                            type="button"
                            onClick={openAdd}
                            aria-label="Add research"
                            title="Add research"
                            className={`${iconBtn} self-end sm:self-auto sm:ml-auto text-[var(--ds-primary)]`}
                        >
                            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14M5 12h14" />
                            </svg>
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <label className="sr-only" htmlFor="filter-type">Type</label>
                    <select id="filter-type" value={type} onChange={(e) => setType(e.target.value)} className={selectClass}>
                        <option value="All">All types</option>
                        {RESEARCH_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                    <label className="sr-only" htmlFor="filter-field">Research field</label>
                    <select id="filter-field" value={field} onChange={(e) => setField(e.target.value)} className={selectClass}>
                        <option value="All">All fields</option>
                        {fieldList.map((f) => (
                            <option key={f} value={f}>{f}</option>
                        ))}
                    </select>
                    <label className="sr-only" htmlFor="filter-year">Year</label>
                    <select id="filter-year" value={year} onChange={(e) => setYear(e.target.value)} className={selectClass}>
                        <option value="All">All years</option>
                        {yearList.map((y) => (
                            <option key={y} value={String(y)}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Daftar */}
            {filtered.length > 0 ? (
                <ul className="border-t border-[var(--ds-border)]">
                    {filtered.map((r) => (
                        <li key={r.id} className="border-b border-[var(--ds-border)] py-6 grid grid-cols-1 sm:grid-cols-[5rem_minmax(0,1fr)_auto] gap-x-6 gap-y-3">
                            <p className="text-sm text-[var(--ds-text-muted)] tabular-nums sm:pt-1">{r.year}</p>

                            <div className="space-y-3 min-w-0">
                                <p className="text-sm text-[var(--ds-text-muted)]">
                                    <span className="text-[var(--ds-accent)] font-medium">{r.type}</span>
                                    {" · "}
                                    {r.field}
                                </p>
                                <h2 className="ds-heading text-xl font-semibold text-[var(--ds-text)]">
                                    <Link
                                        href={`/research/${r.id}`}
                                        className="hover:underline underline-offset-4"
                                    >
                                        {r.title}
                                    </Link>
                                </h2>
                                <p className="ds-prose text-[var(--ds-text-muted)] leading-relaxed line-clamp-3">
                                    {r.abstract}
                                </p>
                                {(r.lecturers.length > 0 || r.students.length > 0) && (
                                    <p className="text-sm text-[var(--ds-text)]">
                                        {[...r.lecturers, ...r.students].join(", ")}
                                    </p>
                                )}
                                {r.keywords.length > 0 && (
                                    <ul className="flex flex-wrap gap-2">
                                        {r.keywords.map((k) => (
                                            <li
                                                key={k}
                                                className="px-2.5 py-1 rounded-full bg-[var(--ds-surface-muted)] text-xs text-[var(--ds-text-muted)]"
                                            >
                                                {k}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {isAdmin && (
                                <div className="flex sm:flex-col items-center gap-1 sm:justify-start">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(r)}
                                        aria-label={`Edit ${r.title}`}
                                        title="Edit"
                                        className={`${iconBtn} text-[var(--ds-accent)]`}
                                    >
                                        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8l8.6-8.6z" />
                                        </svg>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(r)}
                                        aria-label={`Delete ${r.title}`}
                                        title="Delete"
                                        className={`${iconBtn} text-red-600 dark:text-red-400`}
                                    >
                                        <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.9 12a2 2 0 01-2 1.9H7.9a2 2 0 01-2-1.9L5 7m5 4v6m4-6v6M9 7V4h6v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="ds-card p-10 text-center space-y-3">
                    {error ? (
                        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    ) : loading ? (
                        <p className="text-[var(--ds-text-muted)]">Loading…</p>
                    ) : items.length === 0 ? (
                        <>
                            <h2 className="text-lg font-semibold text-[var(--ds-text)]">No research yet</h2>
                            {isAdmin && (
                                <p className="ds-prose mx-auto text-[var(--ds-text-muted)]">
                                    Use the plus button above to add the first research.
                                </p>
                            )}
                        </>
                    ) : (
                        <>
                            <h2 className="text-lg font-semibold text-[var(--ds-text)]">No research found</h2>
                            <p className="ds-prose mx-auto text-[var(--ds-text-muted)]">
                                Try different keywords or clear the filters.
                            </p>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="ds-press min-h-[44px] px-4 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] text-sm font-medium text-[var(--ds-text)] hover:bg-[var(--ds-surface-muted)] transition-colors"
                            >
                                Reset filters
                            </button>
                        </>
                    )}
                </div>
            )}

            <AddResearchModal
                isOpen={isAdmin && isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSave}
                initialData={editingItem}
                fields={fieldList}
            />
        </div>
    );
}

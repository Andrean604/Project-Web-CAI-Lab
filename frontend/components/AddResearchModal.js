"use client";
import { useEffect, useRef, useState } from "react";

export const RESEARCH_TYPES = [
    "Journal Article",
    "Conference Paper",
    "Final Project",
    "Research Report",
    "Other",
];

const emptyForm = {
    title: "",
    abstract: "",
    type: "Journal Article",
    field: "",
    year: String(new Date().getFullYear()),
    lecturers: "",
    students: "",
    keywords: "",
    link: "",
};

const toLines = (list) => (Array.isArray(list) ? list.join("\n") : "");
const fromLines = (text) =>
    text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

const inputClass =
    "w-full min-h-[44px] px-3.5 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] text-sm";
const textareaClass =
    "w-full px-3.5 py-2.5 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] text-sm";
const labelClass = "block text-sm font-medium text-[var(--ds-text)] mb-1";
const hintClass = "mt-1 text-xs text-[var(--ds-text-muted)]";

// onSubmit harus async; kalau melempar error, pesannya tampil di form
export default function AddResearchModal({ isOpen, onClose, onSubmit, initialData = null, fields = [] }) {
    const dialogRef = useRef(null);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (isOpen && !dialog.open) dialog.showModal();
        if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        setError("");
        setForm(
            initialData
                ? {
                    title: initialData.title || "",
                    abstract: initialData.abstract || "",
                    type: initialData.type || "Journal Article",
                    field: initialData.field || "",
                    year: String(initialData.year || new Date().getFullYear()),
                    lecturers: toLines(initialData.lecturers),
                    students: toLines(initialData.students),
                    keywords: toLines(initialData.keywords),
                    link: initialData.link || "",
                }
                : emptyForm
        );
    }, [isOpen, initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            await onSubmit({
                title: form.title,
                abstract: form.abstract,
                type: form.type,
                field: form.field,
                year: Number(form.year),
                lecturers: fromLines(form.lecturers),
                students: fromLines(form.students),
                keywords: fromLines(form.keywords),
                link: form.link,
            });
            onClose();
        } catch (err) {
            setError(err.message);
        }
        setSaving(false);
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="research-modal-title"
            onClose={onClose}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="m-auto w-full max-w-2xl max-h-[90vh] p-0 overflow-hidden rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] text-[var(--ds-text)] overscroll-contain backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
        >
            {isOpen && (
                <form onSubmit={handleSubmit} className="flex flex-col max-h-[90vh]">
                    <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[var(--ds-border)]">
                        <h2 id="research-modal-title" className="text-lg font-semibold">
                            {initialData ? "Edit research" : "Add research"}
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="ds-press w-11 h-11 -mr-2 inline-flex items-center justify-center rounded-[var(--ds-radius-control)] text-[var(--ds-text-muted)] hover:bg-[var(--ds-surface-muted)] transition-colors"
                        >
                            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="overflow-y-auto px-6 py-5 space-y-5">
                        <div>
                            <label htmlFor="research-title" className={labelClass}>
                                Title *
                            </label>
                            <input
                                id="research-title"
                                name="title"
                                type="text"
                                value={form.title}
                                onChange={handleChange}
                                maxLength={250}
                                autoComplete="off"
                                required
                                className={inputClass}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <div>
                                <label htmlFor="research-type" className={labelClass}>
                                    Type *
                                </label>
                                <select
                                    id="research-type"
                                    name="type"
                                    value={form.type}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    {RESEARCH_TYPES.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="research-field" className={labelClass}>
                                    Research field *
                                </label>
                                <input
                                    id="research-field"
                                    name="field"
                                    type="text"
                                    list="research-fields"
                                    value={form.field}
                                    onChange={handleChange}
                                    autoComplete="off"
                                    required
                                    className={inputClass}
                                />
                                <datalist id="research-fields">
                                    {fields.map((f) => (
                                        <option key={f} value={f} />
                                    ))}
                                </datalist>
                            </div>
                            <div>
                                <label htmlFor="research-year" className={labelClass}>
                                    Year *
                                </label>
                                <input
                                    id="research-year"
                                    name="year"
                                    type="number"
                                    min={1990}
                                    max={2100}
                                    inputMode="numeric"
                                    value={form.year}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="research-abstract" className={labelClass}>
                                Abstract *
                            </label>
                            <textarea
                                id="research-abstract"
                                name="abstract"
                                rows={6}
                                value={form.abstract}
                                onChange={handleChange}
                                maxLength={3000}
                                required
                                className={textareaClass}
                            />
                            <p className={`${hintClass} tabular-nums`}>{form.abstract.length}/3000</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="research-lecturers" className={labelClass}>
                                    Faculty
                                </label>
                                <textarea
                                    id="research-lecturers"
                                    name="lecturers"
                                    rows={3}
                                    value={form.lecturers}
                                    onChange={handleChange}
                                    className={textareaClass}
                                />
                                <p className={hintClass}>One name per line.</p>
                            </div>
                            <div>
                                <label htmlFor="research-students" className={labelClass}>
                                    Students
                                </label>
                                <textarea
                                    id="research-students"
                                    name="students"
                                    rows={3}
                                    value={form.students}
                                    onChange={handleChange}
                                    className={textareaClass}
                                />
                                <p className={hintClass}>One name per line.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="research-keywords" className={labelClass}>
                                    Keywords
                                </label>
                                <textarea
                                    id="research-keywords"
                                    name="keywords"
                                    rows={3}
                                    value={form.keywords}
                                    onChange={handleChange}
                                    className={textareaClass}
                                />
                                <p className={hintClass}>One keyword per line.</p>
                            </div>
                            <div>
                                <label htmlFor="research-link" className={labelClass}>
                                    Paper link
                                </label>
                                <input
                                    id="research-link"
                                    name="link"
                                    type="url"
                                    value={form.link}
                                    onChange={handleChange}
                                    autoComplete="off"
                                    placeholder="https://…"
                                    className={inputClass}
                                />
                                <p className={hintClass}>DOI, repository, or PDF. Must start with http(s).</p>
                            </div>
                        </div>

                        {error && (
                            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--ds-border)]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="ds-press min-h-[44px] px-4 rounded-[var(--ds-radius-control)] border border-[var(--ds-border)] text-sm font-medium text-[var(--ds-text)] hover:bg-[var(--ds-surface-muted)] transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="ds-press min-h-[44px] px-5 rounded-[var(--ds-radius-control)] bg-[var(--ds-primary)] hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold transition"
                        >
                            {saving ? "Saving…" : initialData ? "Save changes" : "Save research"}
                        </button>
                    </div>
                </form>
            )}
        </dialog>
    );
}

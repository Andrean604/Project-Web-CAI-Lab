"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AddResearchModal from "@/components/AddResearchModal";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/api";

const iconBtn =
    "ds-press w-11 h-11 inline-flex items-center justify-center rounded-[var(--ds-radius-control)] hover:bg-[var(--ds-surface-muted)] transition-colors";

export default function ResearchDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { isAdmin } = useAuth();
    const [item, setItem] = useState(null);
    const [related, setRelated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        Promise.all([apiFetch(`/api/research/${id}`), apiFetch("/api/research")])
            .then(([one, all]) => {
                if (cancelled) return;
                setItem(one);
                setRelated(all.filter((r) => r.id !== one.id && r.field === one.field).slice(0, 3));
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
    }, [id]);

    const handleSave = async (payload) => {
        const saved = await apiFetch(`/api/research/${id}`, { method: "PUT", body: payload });
        setItem(saved);
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${item.title}"?`)) return;
        try {
            await apiFetch(`/api/research/${id}`, { method: "DELETE" });
            router.push("/research");
        } catch (err) {
            alert(err.message);
        }
    };

    const container = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

    if (loading || error || !item) {
        return (
            <div className={`${container} pt-10 pb-16 space-y-4`}>
                <Link href="/research" className="inline-flex items-center min-h-[44px] text-sm text-[var(--ds-accent)] hover:underline underline-offset-4">
                    ← All research
                </Link>
                {error ? (
                    <p role="alert" className="text-[var(--ds-text)]">
                        {error === "Research not found" ? "This research was not found." : error}
                    </p>
                ) : (
                    <p className="text-[var(--ds-text-muted)]">Loading…</p>
                )}
            </div>
        );
    }

    const people = [
        ...item.lecturers.map((name) => ({ name, role: "Faculty" })),
        ...item.students.map((name) => ({ name, role: "Student" })),
    ];

    return (
        <div className={`${container} pt-8 pb-16 space-y-10`}>
            <div className="flex items-center justify-between gap-4">
                <Link href="/research" className="inline-flex items-center min-h-[44px] text-sm text-[var(--ds-accent)] hover:underline underline-offset-4">
                    ← All research
                </Link>
                {isAdmin && (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            aria-label="Edit research"
                            title="Edit"
                            className={`${iconBtn} text-[var(--ds-accent)]`}
                        >
                            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 112.8 2.8L11.8 15H9v-2.8l8.6-8.6z" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            aria-label="Delete research"
                            title="Delete"
                            className={`${iconBtn} text-red-600 dark:text-red-400`}
                        >
                            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.9 12a2 2 0 01-2 1.9H7.9a2 2 0 01-2-1.9L5 7m5 4v6m4-6v6M9 7V4h6v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>

            <header className="space-y-3 max-w-3xl">
                <p className="text-sm text-[var(--ds-text-muted)]">
                    <span className="text-[var(--ds-accent)] font-medium">{item.type}</span>
                    {" · "}
                    {item.field}
                    {" · "}
                    <span className="tabular-nums">{item.year}</span>
                </p>
                <h1 className="ds-heading text-3xl sm:text-4xl font-bold text-[var(--ds-text)]">{item.title}</h1>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-10 items-start">
                <div className="space-y-10 min-w-0">
                    <section className="space-y-3" aria-labelledby="abstract-title">
                        <h2 id="abstract-title" className="ds-section-title">Abstract</h2>
                        <p className="ds-prose text-[var(--ds-text)] leading-relaxed whitespace-pre-line">
                            {item.abstract}
                        </p>
                    </section>

                    {item.keywords.length > 0 && (
                        <section className="space-y-3" aria-labelledby="keywords-title">
                            <h2 id="keywords-title" className="ds-section-title">Keywords</h2>
                            <ul className="flex flex-wrap gap-2">
                                {item.keywords.map((k) => (
                                    <li key={k} className="px-3 py-1 rounded-full bg-[var(--ds-surface-muted)] text-sm text-[var(--ds-text-muted)]">
                                        {k}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {people.length > 0 && (
                        <section className="space-y-3" aria-labelledby="team-title">
                            <h2 id="team-title" className="ds-section-title">Research team</h2>
                            <dl className="ds-sheet">
                                {people.map((p, i) => (
                                    <div key={`${p.name}-${i}`} className="ds-sheet-row">
                                        <dt>{p.role}</dt>
                                        <dd>{p.name}</dd>
                                    </div>
                                ))}
                            </dl>
                        </section>
                    )}
                </div>

                <aside className="lg:sticky lg:top-24 space-y-3">
                    <h2 className="ds-section-title">Research details</h2>
                    <dl className="ds-sheet">
                        <div className="ds-sheet-row">
                            <dt>Type</dt>
                            <dd>{item.type}</dd>
                        </div>
                        <div className="ds-sheet-row">
                            <dt>Field</dt>
                            <dd>{item.field}</dd>
                        </div>
                        <div className="ds-sheet-row">
                            <dt>Year</dt>
                            <dd className="tabular-nums">{item.year}</dd>
                        </div>
                    </dl>
                    {item.link && (
                        <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ds-press inline-flex w-full items-center justify-center min-h-[44px] px-6 rounded-[var(--ds-radius-control)] bg-[var(--ds-primary)] hover:brightness-110 text-white font-semibold text-sm transition"
                        >
                            Open paper
                            <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                    )}
                </aside>
            </div>

            {related.length > 0 && (
                <section className="border-t border-[var(--ds-border)] pt-8 space-y-4" aria-labelledby="related-title">
                    <h2 id="related-title" className="ds-section-title">More in {item.field}</h2>
                    <ul className="divide-y divide-[var(--ds-border)] border-y border-[var(--ds-border)]">
                        {related.map((r) => (
                            <li key={r.id}>
                                <Link
                                    href={`/research/${r.id}`}
                                    className="flex items-baseline gap-4 py-4 hover:bg-[var(--ds-surface-muted)] -mx-2 px-2 rounded-lg transition-colors"
                                >
                                    <span className="text-sm text-[var(--ds-text-muted)] tabular-nums">{r.year}</span>
                                    <span className="font-medium text-[var(--ds-text)]">{r.title}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <AddResearchModal
                isOpen={isAdmin && isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSave}
                initialData={item}
                fields={[item.field]}
            />
        </div>
    );
}

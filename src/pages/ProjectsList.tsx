import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from 'react-router-dom';
import { adminGetProjects } from "../services/projects";
import type { IProject } from "../services/projects";

export default function ProjectsList() {
    const [projects, setProjects] = useState<IProject[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [membersOpen, setMembersOpen] = useState<Record<number, boolean>>({});
    const [membersPopup, setMembersPopup] = useState<{ id: number; left: number; top: number } | null>(null);
    const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const pageSize = 5; // items per page

    useEffect(() => {
        const fetchData = async () => {
            const res = await adminGetProjects();
            setProjects(res.data.projects || []);
        };
        fetchData();
    }, []);

    const paginated = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return projects.slice(start, start + pageSize);
    }, [projects, currentPage]);

    // only white and a light-blue pastel for cards
    const colorPalette = [
        'bg-white',
        'bg-sky-50'
    ];

    const borderMap: Record<string, string> = {
        'bg-white': 'border-black/20',
        'bg-sky-50': 'border-black/20'
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-2xl font-bold mb-4 text-slate-900 text-center">Danh sách đề tài</h1>

            {projects.length === 0 ? (
                <div className="text-gray-500">Không có đề tài nào.</div>
            ) : (
                <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
                        {paginated.map((p, idx) => {
                            const pick = (p.id ?? idx) % colorPalette.length;
                            const color = colorPalette[pick];
                            const borderClass = borderMap[color];

                            return (
                            <div key={p.id} className="w-full" ref={(el) => { cardRefs.current[p.id] = el; }}>
                                <article className={`border ${borderClass} rounded-lg shadow-sm overflow-hidden flex flex-col transition-transform transform hover:-translate-y-1 hover:shadow-md ${color}`}>
                                    <div className="p-5 flex-1 flex flex-col justify-between text-sky-700">
                                        <div className="flex flex-col space-y-2">

                                            <div className="text-sm text-sky-500 font-mono">#{p.id}</div>
                                            <h3 className="text-xl font-bold text-sky-800">{p.title}</h3>

                                            <div className="text-sm text-sky-700">
                                                <div><span className="font-medium text-sky-600">Người đề xuất: </span><span className="text-sky-800">{p.proposer_name}</span></div>
                                                <div className="mt-1"><span className="font-medium text-sky-600">Email: </span><a className="underline text-sky-700 hover:opacity-90" href={`mailto:${p.email}`}>{p.email}</a></div>
                                            </div>

                                            <div className="text-sm text-sky-700">
                                                <div className="text-xs text-sky-600">Lĩnh vực</div>
                                                <div className="font-medium text-sky-800">{p.field}</div>
                                            </div>

                                            <div>
                                                <div className="flex items-center justify-between">
                                                        <div className="text-xs text-sky-600">Thành viên</div>

                                                    <div className="flex items-center space-x-2">
                                                        {p.members && p.members.length === 1 ? (
                                                            <div className="text-xs text-indigo-700 font-medium">{p.members[0].name}</div>
                                                        ) : (
                                                            <>
                                                                <div className="text-xs text-sky-700 font-medium">{p.members?.length ?? 0} thành viên</div>
                                                                <button
                                                                    onClick={() => {
                                                                        const willOpen = !membersOpen[p.id];
                                                                        setMembersOpen((prev) => ({ ...prev, [p.id]: willOpen }));
                                                                        if (willOpen) {
                                                                            const el = cardRefs.current[p.id];
                                                                            if (el) {
                                                                                const rect = el.getBoundingClientRect();
                                                                                // position popup below the card
                                                                                setMembersPopup({ id: p.id, left: rect.left + window.scrollX, top: rect.bottom + window.scrollY });
                                                                            } else {
                                                                                setMembersPopup(null);
                                                                            }
                                                                        } else {
                                                                            setMembersPopup(null);
                                                                        }
                                                                    }}
                                                                    className="text-sky-700 p-1 rounded hover:bg-sky-50"
                                                                    aria-label={membersOpen[p.id] ? 'Ẩn thành viên' : 'Xem thành viên'}
                                                                    title={membersOpen[p.id] ? 'Ẩn thành viên' : 'Xem thành viên'}
                                                                >
                                                                    {membersOpen[p.id] ? (
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-700" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10a9.96 9.96 0 011.675-5.375M9.88 9.88a3 3 0 014.24 4.24M3 3l18 18" />
                                                                        </svg>
                                                                    ) : (
                                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-700" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.269 2.943 9.542 7-1.273 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                            <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                                                                        </svg>
                                                                    )}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            {/* move date display here, under members (highlighted) */}
                                            <div className="mt-2">
                                                {(p.expected_start || p.expected_end) ? (
                                                    <span className="inline-block text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-1 rounded">{p.expected_start ? new Date(p.expected_start).toLocaleDateString() : ''}{p.expected_end ? ` — ${new Date(p.expected_end).toLocaleDateString()}` : ''}</span>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>

                                    <footer className="p-3 border-t border-black/20" style={{backgroundColor: 'rgba(255,255,255,0.94)'}}>
                                        <div className="flex items-center justify-between text-sm text-sky-800">
                                            <div>
                                                    {p.attachments && p.attachments.length > 0 ? (
                                                        <div className="flex flex-wrap gap-2">
                                                                {p.attachments.map((f) => (
                                                                <a key={f.id} href={f.file_url} target="_blank" rel="noreferrer" className="text-xs bg-white text-sky-800 border border-black/20 px-2 py-1 rounded-md hover:bg-sky-50">{f.file_name}</a>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-indigo-700">No files</span>
                                                    )}

                                                    <div className="mt-2">
                                                        <Link to={`/admin/detail/${p.id}`} className="inline-block text-xs text-white bg-sky-600 px-3 py-1 rounded-md hover:opacity-90">Xem chi tiết</Link>
                                                    </div>
                                                </div>
                                            <div className={`text-xs font-semibold px-2 py-1 rounded-full ${p.status?.toLowerCase().includes('approved') ? 'bg-white text-green-700' : p.status?.toLowerCase().includes('pending') ? 'bg-white text-sky-700' : p.status?.toLowerCase().includes('reject') ? 'bg-white text-red-700' : 'bg-white text-gray-700'}`}>
                                                {p.status}
                                            </div>
                                        </div>
                                        
                                    </footer>
                                </article>
                            </div>
                            );
                        })}
                    </div>

                    {/* popup for members (rendered globally) */}
                    {membersPopup && (() => {
                        const proj = projects.find(x => x.id === membersPopup.id);
                        if (!proj) return null;
                        return (
                            <div style={{ position: 'absolute', left: membersPopup.left, top: membersPopup.top, transform: 'translateY(-110%)', zIndex: 60 }}>
                                <div className="w-80 bg-white border border-black/20 rounded-lg shadow-lg p-3">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-sm font-medium text-sky-800">Danh sách thành viên ({proj.members?.length ?? 0})</div>
                                        <button className="text-sm text-gray-500" onClick={() => { setMembersOpen(prev => ({ ...prev, [proj.id]: false })); setMembersPopup(null); }}>Đóng</button>
                                    </div>
                                    <div className="max-h-48 overflow-auto text-sm space-y-2">
                                        {proj.members && proj.members.length > 0 ? (
                                            proj.members.map(m => (
                                                <div key={m.id ?? `${m.name}-${m.role}`} className="text-sky-800">
                                                    <span className="font-medium">{m.name}</span>
                                                    {m.role && <span className="text-sky-600"> — {m.role}</span>}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-sky-600">Không có thành viên</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })()}

                    {/* pagination controls */}
                    <div className="mt-6">
                        <Pagination
                            total={projects.length}
                            pageSize={pageSize}
                            current={currentPage}
                            onChange={(pg) => setCurrentPage(pg)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function Pagination({ total, pageSize, current, onChange }: { total: number; pageSize: number; current: number; onChange: (p: number) => void }) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-600">Hiển thị {pageSize} / trang — tổng {total} đề tài</div>
            <nav className="inline-flex items-center gap-2">
                <button
                    className={`px-3 py-1 rounded-md border ${current === 1 ? 'text-gray-400 border-gray-200' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                    onClick={() => onChange(Math.max(1, current - 1))}
                    disabled={current === 1}
                >
                    Prev
                </button>

                <div className="inline-flex items-center gap-1">
                    {pages.map((p) => (
                        <button
                            key={p}
                            onClick={() => onChange(p)}
                            className={`w-9 h-9 inline-flex items-center justify-center rounded-md ${p === current ? 'bg-sky-600 text-white' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                <button
                    className={`px-3 py-1 rounded-md border ${current === totalPages ? 'text-gray-400 border-gray-200' : 'text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                    onClick={() => onChange(Math.min(totalPages, current + 1))}
                    disabled={current === totalPages}
                >
                    Next
                </button>
            </nav>
        </div>
    );
}

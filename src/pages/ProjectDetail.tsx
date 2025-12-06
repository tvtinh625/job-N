import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProjectById, updateProject } from "../services/projects";
import type { IProject } from "../services/projects";

export default function ProjectDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState<IProject | null>(null);
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState<Partial<IProject>>({});

    useEffect(() => {
        if (!id) return;
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await getProjectById(Number(id));
                setProject(res.data.project ?? res.data);
                setForm(res.data.project ?? res.data);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [id]);

    const handleChange = (k: keyof IProject, v: any) => {
        setForm((s) => ({ ...(s || {}), [k]: v }));
    };

    const handleSave = async () => {
        if (!project) return;
        setLoading(true);
        try {
            await updateProject(project.id, form);
            alert('Cập nhật thành công');
            setEditing(false);
            // refresh
            const res = await getProjectById(project.id);
            setProject(res.data.project ?? res.data);
            setForm(res.data.project ?? res.data);
        } catch (err) {
            console.error(err);
            alert('Lỗi khi lưu');
        } finally {
            setLoading(false);
        }
    };

    if (!id) {
        return <div className="p-6">Không có id đề tài.</div>;
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold">Chi tiết đề tài</h1>
                    <div className="space-x-2">
                        <button onClick={() => navigate(-1)} className="px-3 py-1 border rounded">Quay lại</button>
                        <button onClick={() => setEditing((e) => !e)} className="px-3 py-1 bg-sky-600 text-white rounded">{editing ? 'Hủy' : 'Chỉnh sửa'}</button>
                    </div>
                </div>

                {loading ? (
                    <div>Đang tải...</div>
                ) : project ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tiêu đề</label>
                            {editing ? (
                                <input value={form.title || ''} onChange={(e) => handleChange('title', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                            ) : (
                                <div className="mt-1 text-lg font-semibold">{project.title}</div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Người đề xuất</label>
                                {editing ? (
                                    <input value={form.proposer_name || ''} onChange={(e) => handleChange('proposer_name', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                                ) : (
                                    <div className="mt-1">{project.proposer_name}</div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                {editing ? (
                                    <input value={form.email || ''} onChange={(e) => handleChange('email', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                                ) : (
                                    <div className="mt-1">{project.email}</div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Lĩnh vực</label>
                            {editing ? (
                                <input value={form.field || ''} onChange={(e) => handleChange('field', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                            ) : (
                                <div className="mt-1">{project.field}</div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Bắt đầu dự kiến</label>
                                {editing ? (
                                    <input type="date" value={form.expected_start ? new Date(form.expected_start).toISOString().slice(0,10) : ''} onChange={(e) => handleChange('expected_start', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                                ) : (
                                    <div className="mt-1">{project.expected_start ? new Date(project.expected_start).toLocaleDateString() : '-'}</div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Kết thúc dự kiến</label>
                                {editing ? (
                                    <input type="date" value={form.expected_end ? new Date(form.expected_end).toISOString().slice(0,10) : ''} onChange={(e) => handleChange('expected_end', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                                ) : (
                                    <div className="mt-1">{project.expected_end ? new Date(project.expected_end).toLocaleDateString() : '-'}</div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
                            {editing ? (
                                <input value={form.status || ''} onChange={(e) => handleChange('status', e.target.value)} className="mt-1 block w-full border px-2 py-1 rounded" />
                            ) : (
                                <div className="mt-1">{project.status}</div>
                            )}
                        </div>

                        <div className="flex items-center justify-end space-x-2">
                            {editing && (
                                <>
                                    <button onClick={() => setEditing(false)} className="px-4 py-2 border rounded">Hủy</button>
                                    <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded">Lưu</button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>Không tìm thấy đề tài</div>
                )}
            </div>
        </div>
    );
}

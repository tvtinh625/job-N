import { useState } from "react";
import { submitProject } from "../services/projects";

type MemberRow = {
  name: string;
  role: string;
}

export default function UploadProject() {
  const [title, setTitle] = useState("");
  const [proposer, setProposer] = useState("");
  const [email, setEmail] = useState("");
  const [field, setField] = useState("");
  const [expectedStart, setExpectedStart] = useState("");
  const [expectedEnd, setExpectedEnd] = useState("");
  const [members, setMembers] = useState<MemberRow[]>([{ name: "", role: "Vai trò" }]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addMember = () => {
    setMembers([...members, { name: "", role: "Vai trò" }]);
  };

  const updateMember = (
    index: number,
    field: keyof MemberRow,
    value: string
  ) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const removeMember = (index: number) => {
    if (members.length <= 1) return; // keep at least one
    setMembers((prev) => prev.filter((_, i) => i !== index));
    setErrors((prev) => ({ ...prev, members: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Tiêu đề là bắt buộc.";
    if (!proposer.trim()) e.proposer = "Người đề xuất là bắt buộc.";
    if (!email.trim()) e.email = "Email là bắt buộc.";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Email không hợp lệ.";
    if (!field.trim()) e.field = "Lĩnh vực là bắt buộc.";
    if (!expectedStart) e.expectedStart = "Ngày bắt đầu dự kiến là bắt buộc.";
    if (!expectedEnd) e.expectedEnd = "Ngày kết thúc dự kiến là bắt buộc.";

    // date logical checks
    const todayDate = new Date();
    if (expectedStart) {
      const s = new Date(expectedStart + 'T00:00:00');
      if (s < new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate())) {
        e.expectedStart = 'Ngày bắt đầu không được là quá khứ.';
      }
      if (expectedEnd) {
        const en = new Date(expectedEnd + 'T00:00:00');
        if (en < s) {
          e.expectedEnd = 'Ngày kết thúc phải sau hoặc cùng ngày bắt đầu.';
        }
      }
    }

    // members validation
    if (!members || members.length === 0) {
      e.members = "Phải có ít nhất 1 thành viên.";
    } else {
      const emptyName = members.some((m) => !m.name || !m.name.trim());
      if (emptyName) e.members = "Tên thành viên không được để trống.";
      const leaderCount = members.filter((m) => m.role === "Nhóm trưởng").length;
      if (leaderCount !== 1) e.members = "Phải có đúng 1 Nhóm trưởng.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // helper to format today as yyyy-mm-dd for input[min]
  const formatDate = (d: Date) => {
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const today = formatDate(new Date());

  const handleSubmit = async (eEvent: React.FormEvent) => {
    eEvent.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append("title", title);
    formData.append("proposer_name", proposer);
    formData.append("email", email);
    formData.append("field", field);
    formData.append("expected_start", expectedStart);
    formData.append("expected_end", expectedEnd);

    members.forEach((m) => {
      formData.append("members[]", m.name);
      formData.append("roles[]", m.role);
    });

    if (files) {
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });
    }

    await submitProject(formData);
    alert("Gửi đề tài thành công!");
  };

  return (
    <div className="p-6 flex justify-center">
      <div className="w-full max-w-3xl">
        <h1 className="text-2xl font-bold mb-4 text-center">Nộp đề tài</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <input type="text" placeholder="Tên đề tài" className="input input-bordered w-full" value={title} onChange={(e) => setTitle(e.target.value)} />
            {errors.title && <div className="text-sm text-red-600 mt-1">{errors.title}</div>}
          </div>

          <div>
            <input type="text" placeholder="Người đề xuất" className="input input-bordered w-full" value={proposer} onChange={(e) => setProposer(e.target.value)} />
            {errors.proposer && <div className="text-sm text-red-600 mt-1">{errors.proposer}</div>}
          </div>

          <div>
            <input type="email" placeholder="Email" className="input input-bordered w-full" value={email} onChange={(e) => setEmail(e.target.value)} />
            {errors.email && <div className="text-sm text-red-600 mt-1">{errors.email}</div>}
          </div>

          <div>
            <input type="text" placeholder="Lĩnh vực" className="input input-bordered w-full" value={field} onChange={(e) => setField(e.target.value)} />
            {errors.field && <div className="text-sm text-red-600 mt-1">{errors.field}</div>}
          </div>

          <div>
            <h2 className="font-semibold mb-2">Thời gian dự kiến</h2>
            <div className="grid grid-cols-2 gap-4">
              <input type="date" className="input input-bordered" value={expectedStart} min={today} onChange={(e) => {
                const val = e.target.value;
                setExpectedStart(val);
                // if end exists and is before new start, clear end
                if (expectedEnd && val && new Date(expectedEnd + 'T00:00:00') < new Date(val + 'T00:00:00')) {
                  setExpectedEnd('');
                }
                // clear previous errors for dates
                setErrors(prev => ({ ...prev, expectedStart: '', expectedEnd: '' }));
              }} />
              <input type="date" className="input input-bordered" value={expectedEnd} min={expectedStart || today} onChange={(e) => { setExpectedEnd(e.target.value); setErrors(prev => ({ ...prev, expectedEnd: '' })); }} />
            </div>
          </div>

          <div>
            <h2 className="font-semibold mb-2">Vai trò</h2>
            {members.map((m, i) => (
              <div key={i} className="flex gap-2 mb-2 items-center">
                <input type="text" className="input input-bordered flex-1" placeholder="Tên" value={m.name} onChange={(e) => { updateMember(i, "name", e.target.value); setErrors(prev => ({ ...prev, members: '' })); }} />
                <select value={m.role} onChange={(e) => { updateMember(i, "role", e.target.value); setErrors(prev => ({ ...prev, members: '' })); }} className="select select-bordered w-40">
                  <option value="Nhóm trưởng">Nhóm trưởng</option>
                  <option value="Thành viên">Thành viên</option>
                </select>
                <button type="button" className="btn btn-sm btn-ghost text-red-600" onClick={() => removeMember(i)} aria-label="Xóa thành viên">✕</button>
              </div>
            ))}

            {errors.members && <div className="text-sm text-red-600 mt-1">{errors.members}</div>}

            <div className="flex items-center gap-4 mt-2">
              <button type="button" className="btn btn-outline" onClick={addMember}>+ Thêm thành viên</button>
              <input type="file" multiple className="file-input file-input-bordered" onChange={(e) => setFiles(e.target.files)} />
            </div>
          </div>

          <button className="btn btn-primary" type="submit">Gửi đề tài</button>
        </form>
      </div>
    </div>
  );
}

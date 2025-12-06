import { useState } from "react";
import { createPortal } from 'react-dom';
import { useNavigate } from "react-router-dom";
import Login from "../pages/Login";

export default function ProfileMenu({ label, mode }: { label?: string, mode?: 'avatar' | 'label' | 'hamburger' }) {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState<null | 'login' | 'register' | 'edit'>(null);

  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem('token');
  const [profile, setProfile] = useState<{ name: string; avatar: string }>({
    name: localStorage.getItem('name') || '',
    avatar: localStorage.getItem('avatar') || ''
  });

  return (
    <div className="relative">
      <button
        className="flex items-center gap-2 focus:outline-none px-2 py-1 rounded hover:bg-sky-200/40"
        onClick={() => setOpen((s) => !s)}
        aria-label="Hồ sơ của tôi"
        title="Hồ sơ của tôi"
      >
        {mode === 'hamburger' ? (
          <div className="flex flex-col justify-center items-center w-6 h-5 gap-1">
            <span className="block w-6 h-0.5 bg-current rounded" />
            <span className="block w-6 h-0.5 bg-current rounded" />
            <span className="block w-6 h-0.5 bg-current rounded" />
          </div>
        ) : mode === 'label' || label ? (
          <span className="text-sm font-medium">{label || 'Hồ sơ'}</span>
        ) : (
          <img src={localStorage.getItem('avatar') || '/favicon.ico'} alt="avatar" className="w-9 h-9 rounded-full ring-2 ring-white shadow-sm" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-lg z-50 text-sm overflow-hidden ring-1 ring-indigo-50">
              <div className="p-3 border-b bg-indigo-50">
            <div className="flex items-center gap-3">
              <img src={profile.avatar || '/favicon.ico'} className="w-12 h-12 rounded-full" />
              <div>
                <div className="font-medium text-indigo-800">{profile.name || 'Khách'}</div>
                <div className="text-xs text-indigo-600">Hồ sơ của tôi</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col p-2">
            {!isLoggedIn ? (
              <>
                <button className="text-left px-3 py-2 rounded hover:bg-indigo-50 text-indigo-600 font-medium" onClick={() => { setModal('login'); setOpen(false); }}>
                  Đăng nhập
                </button>
                
              </>
            ) : (
              <>
                <button className="text-left px-3 py-2 rounded hover:bg-indigo-50 text-indigo-600 font-medium" onClick={() => { setModal('edit'); setOpen(false); }}>
                  Chỉnh sửa hồ sơ
                </button>
                <button className="text-left px-3 py-2 rounded hover:bg-slate-50 text-red-600" onClick={() => { localStorage.removeItem('token'); setModal(null); setOpen(false); navigate('/login'); }}>
                  Đăng xuất
                </button>
              </>
            )}

          </div>
        </div>
      )}

      {/* modal area rendered via portal to avoid clipping by header */}
      {modal && (
        (typeof document !== 'undefined') ? createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModal(null)} />
            <div role="dialog" aria-modal="true" className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6 z-50">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-indigo-700">
                  {modal === 'edit' ? 'Chỉnh sửa hồ sơ' : modal === 'login' ? 'Đăng nhập' : 'Đăng ký'}
                </h3>
                <button className="text-indigo-500 hover:text-indigo-700" onClick={() => setModal(null)}>Đóng</button>
              </div>

              <div>
                {modal === 'login' && <Login />}
                {modal === 'register' && <RegisterForm onDone={() => setModal(null)} />}
                {modal === 'edit' && <EditProfileForm onDone={() => setModal(null)} onSaveProfile={(p) => setProfile(p)} />}
              </div>
            </div>
          </div>,
          document.body
        ) : null
      )}
    </div>
  );
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');

  const handleRegister = async () => {
    // placeholder: call register API if available
    console.log('register', { username, password, email });
    alert('Đã đăng ký (demo)');
    onDone();
  };

  return (
    <div>
      <input placeholder="Tên đăng nhập" className="input input-bordered w-full mb-3" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input placeholder="Email" className="input input-bordered w-full mb-3" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Mật khẩu" className="input input-bordered w-full mb-3" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="btn btn-primary w-full" onClick={handleRegister}>Đăng ký</button>
    </div>
  );
}

function EditProfileForm({ onDone, onSaveProfile }: { onDone: () => void; onSaveProfile: (p: { name: string; avatar: string }) => void }) {
  const [name, setName] = useState(localStorage.getItem('name') || '');
  const [avatar, setAvatar] = useState(localStorage.getItem('avatar') || '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setErr('Tên hiển thị không được để trống.');
      return;
    }
    setSaving(true);
    try {
      localStorage.setItem('name', name.trim());
      localStorage.setItem('avatar', avatar.trim());
      onSaveProfile({ name: name.trim(), avatar: avatar.trim() });
      alert('Đã lưu (demo)');
      onDone();
    } catch (e) {
      setErr('Lưu thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {err && <div className="text-sm text-red-600 mb-2">{err}</div>}
      <label className="block text-sm mb-1">Tên hiển thị</label>
      <input placeholder="Tên hiển thị" className="input input-bordered w-full mb-3" value={name} onChange={(e) => setName(e.target.value)} />

      <label className="block text-sm mb-1">Avatar URL</label>
      <div className="flex items-center gap-3 mb-3">
        <input placeholder="Avatar URL" className="input input-bordered flex-1" value={avatar} onChange={(e) => setAvatar(e.target.value)} />
        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
          <img src={avatar || '/favicon.ico'} alt="preview" className="w-full h-full object-cover" />
        </div>
      </div>

      <button className="btn btn-primary w-full" onClick={handleSave} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
    </div>
  );
}

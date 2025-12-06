import { Link } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";

export default function Header() {
  return (
    <header className="sticky top-0 z-40">
      <nav className="bg-sky-100/60 backdrop-blur-sm text-sky-900 border-b border-sky-200/50 shadow-md">
        <div className="relative flex items-center px-4 py-3">
          {/* left: logo, stuck to left */}
          <div className="flex-none">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-sky-900 font-bold">P</div>
            </Link>
          </div>

          {/* center: page links, always centered */}
          <div className="flex-1 flex justify-center">
            <div className="hidden sm:flex items-center gap-4">
              <Link to="/admin/detail" className="px-3 py-2 rounded-md text-sm hover:bg-sky-300/60">Đề tài</Link>
              <Link to="/admin/upload" className="px-3 py-2 rounded-md text-sm hover:bg-sky-300/60">Upload</Link>
            </div>
          </div>

          {/* right: profile, stuck to right */}
          <div className="flex-none">
            <ProfileMenu mode="hamburger" />
          </div>
        </div>
      </nav>
    </header>
  );
}

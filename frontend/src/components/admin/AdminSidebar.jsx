import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderOpen, Briefcase, Mail, KeyRound, Plus, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// The one menu for every admin page. Add new admin modules here.
const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/admin/gallery', label: 'Gallery', Icon: FolderOpen },
  { to: '/admin/projects', label: 'Projects', Icon: Briefcase },
  { to: '/admin/subscribers', label: 'Subscribers', Icon: Mail },
  { to: '/admin/password', label: 'Change Password', Icon: KeyRound },
  { to: '/admin/news/new', label: 'New Article', Icon: Plus },
];

export default function AdminSidebar() {
  const { admin, logout } = useAuth();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span>🌿</span>
        <div>
          <div className="admin-sidebar__brand-name">LPRES CMS</div>
          <div className="admin-sidebar__brand-sub">Admin Portal</div>
        </div>
      </div>

      <nav className="admin-sidebar__nav">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className="admin-sidebar__nav-item">
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar__user">
        <div className="admin-sidebar__avatar">{admin?.username?.[0]?.toUpperCase()}</div>
        <div>
          <div className="admin-sidebar__uname">{admin?.username}</div>
          <div className="admin-sidebar__uemail">{admin?.email}</div>
        </div>
        <button className="admin-sidebar__logout" onClick={logout} title="Sign out">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}

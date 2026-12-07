import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/weekend', label: 'Weekend' },
  { to: '/explore', label: 'Explore' },
  { to: '/people', label: 'People' },
];

export function TabBar() {
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
          <span className="kd-label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

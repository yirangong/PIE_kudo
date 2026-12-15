import { CalendarBlank, Compass, UsersThree } from '@phosphor-icons/react';
import { NavLink, useMatch } from 'react-router-dom';

const TABS = [
  { to: '/weekend', label: 'Weekend', icon: CalendarBlank },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/people', label: 'People', icon: UsersThree },
];

export function TabBar() {
  const inRoster = useMatch('/runners');
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map((t) => (
        <NavLink key={t.to} to={t.to} className={({ isActive }) => `tab${(isActive || (inRoster && t.to === '/explore')) ? ' active' : ''}`}>
          <t.icon className="ui-icon" weight="light" aria-hidden="true" />
          <span className="kd-label">{t.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

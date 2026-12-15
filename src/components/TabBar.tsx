import { CalendarBlank, Compass, UsersThree } from '@phosphor-icons/react';
import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { to: '/weekend', label: 'Weekend', icon: CalendarBlank },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/people', label: 'People', icon: UsersThree },
];

export function TabBar() {
  const { pathname } = useLocation();
  const section = pathname === '/runners' ? '/people' : pathname;
  return (
    <nav className="tabs" aria-label="Main">
      {TABS.map(({ to, label, icon: Icon }) => {
        const active = section === to;
        return (
          <Link key={to} to={to} aria-current={active ? 'location' : undefined} className={active ? 'tab active' : 'tab'}>
            <Icon className="ui-icon" weight={active ? 'regular' : 'light'} aria-hidden="true" />
            <span className="kd-label">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

import { Link, useLocation } from 'react-router-dom';

export function TabBar() {
  const { pathname } = useLocation();
  const section = pathname === '/runners' ? '/people' : pathname;
  return (
    <nav className="tabs" aria-label="Main">
      {['Weekend', 'Explore', 'People'].map(label => {
        const to = '/' + label.toLowerCase();
        return <Link key={to} to={to} aria-current={section === to ? 'page' : undefined} className="tab">{label}</Link>;
      })}
    </nav>
  );
}

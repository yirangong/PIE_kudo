import { Link, useLocation } from 'react-router-dom';
import { KudosFace } from './KudosFace';

export function TabBar() {
  const { pathname } = useLocation();
  const section = pathname === '/runners' ? '/people' : pathname;
  return (
    <nav className="tabs" aria-label="Main">
      {['Weekend', 'Explore', 'Ask Kudos', 'People'].map(label => {
        const ask = label === 'Ask Kudos';
        const to = ask ? '/ask' : '/' + label.toLowerCase();
        return <Link key={to} to={to} aria-current={section === to ? 'page' : undefined} className={ask ? 'ask-tab' : 'tab'}>
          {ask && <KudosFace />}{label}
        </Link>;
      })}
    </nav>
  );
}

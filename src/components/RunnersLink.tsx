import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { runners } from '../data/runners';
import { Avatar } from './Brand';

export function RunnersLink() {
  return (
    <Link className="runners-link" to="/runners">
      <span className="avatar-stack" aria-hidden="true">
        {runners.slice(0, 3).map(runner => <Avatar key={runner.id} name={runner.name} />)}
      </span>
      <span>
        <span className="title">Meet the runners</span>
        <span className="body-s muted">{runners.length} runners · Simulated weekend</span>
      </span>
      <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
    </Link>
  );
}

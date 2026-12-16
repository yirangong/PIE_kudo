import { ArrowRight } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { useStore } from '../state/store';
import { weekendAthletes } from '../data/runners';
import { Avatar } from './Brand';

export function RunnersLink() {
  const { race } = useStore();
  const runners = weekendAthletes(race);
  return (
    <Link className="runners-link" to="/people?view=board" state={{ fromExplore: true }}>
      <span className="avatar-stack" aria-hidden="true">
        {runners.slice(0, 3).map(runner => <Avatar key={runner.id} name={runner.name} />)}
      </span>
      <span>
        <span className="title">Meet the athletes</span>
        <span className="body-s muted">{runners.length} athletes · Running and HYROX</span>
      </span>
      <ArrowRight className="ui-icon" weight="light" aria-hidden="true" />
    </Link>
  );
}

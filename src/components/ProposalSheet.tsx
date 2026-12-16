import { Attendees, WeekendBib } from './WeekendKit';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, UsersThree, X } from '@phosphor-icons/react';
import { Sheet } from './Sheet';
import { EventTitle, LaneMark } from './Brand';
import { BOOST_NOTES, DECLINE_REASONS, match, type Boost, type Proposal } from '../agent/match';
import { weekday } from '../agent/time';
import { eventsForRace } from '../data';
import { reserve, useStore } from '../state/store';
import s from './ProposalSheet.module.css';

type Phase = 'idle' | 'saving' | 'asking';

export function cancelLine(price: number, full: boolean): string {
  const cost = price ? `£${price}` : 'Free';
  return `${cost}. ${full ? "Leave the waitlist" : "Cancel"} any time before the start.`;
}

/** The core moment: Kudos proposes, the athlete decides. Nothing saves without the tap. */
export function ProposalSheet({ onClose }: { onClose: () => void }) {
  const { state, update, proposals, race, now } = useStore();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [answer, setAnswer] = useState<Boost | null>(null);
  const [justSaved, setJustSaved] = useState<Proposal | null>(null);
  const touchX = useRef<number | null>(null);

  const total = proposals.length;
  const i = Math.min(index, Math.max(total - 1, 0));
  const p = justSaved ?? proposals[i];

  const go = (n: number) => {
    if (phase !== 'idle' || n < 0 || n >= total) return;
    setIndex(n);
    setJustSaved(null);
  };

  if (!p) {
    const remaining = eventsForRace(race.id).filter(e =>
      !state.saved[e.id] && !state.attended.includes(e.id) && e.day + e.start > now.day + now.time);
    const reason = !remaining.length ? 'There are no unsaved plans left this weekend.' :
      remaining.every(e => state.declined.includes(e.id)) ? 'You passed on the remaining plans. You can revisit them in Explore.' :
      `No new plans fit your schedule and ${state.profile.boosts?.includes('closer') ? 15 : 20}-minute walk. Explore shows longer walks too.`;
    return (
      <Sheet label="Kudos proposals" onClose={onClose} className="kd-proposal">
        <div className="kd-proposal-who">
          <LaneMark />
          <span className="kd-label">Your weekend</span>
        </div>
        <h3>Nothing else fits right now.</h3>
        <p>{reason}</p>
        <div className={s.actions}>
          <Link className="kd-btn" to="/explore" onClick={onClose}>
            See every plan
          </Link>
          <button className="kd-btn kd-btn-text" onClick={onClose}>
            Close
          </button>
        </div>
      </Sheet>
    );
  }

  const e = p.event;
  const status = state.saved[e.id];
  const full = e.going >= e.capacity;
  const isNew = state.lastAdjust && !state.lastAdjust.prevIds.includes(e.id) && (
    (state.lastAdjust.boost === 'later' && e.start > '09:00') ||
    (state.lastAdjust.boost === 'no-pace' && !e.paceMin) ||
    (state.lastAdjust.boost === 'closer' && e.walkMinutes[state.profile.areaId] <= 15) ||
    (state.lastAdjust.boost === 'smaller' && e.capacity <= 12)
  );

  const save = () => {
    setPhase('saving');
    window.setTimeout(() => {
      update(st => reserve(st, e));
      setJustSaved(p);
      setPhase('idle');
    }, 600);
  };

  const decline = () => {
    const boost = answer;
    const prevIds = proposals.map((x) => x.event.id);
    const declined = [...state.declined, e.id];
    const profile = boost
      ? { ...state.profile, boosts: Array.from(new Set([...(state.profile.boosts ?? []), boost])) }
      : state.profile;
    update((st) => ({
      ...st,
      declined,
      profile,
      lastAdjust: boost ? { boost, prevIds } : null,
    }));
    // Re-rank before choosing which page to show.
    const next = match(profile, eventsForRace(race.id), race, declined, { ...state, now });
    const firstNew = next.findIndex((x) => !prevIds.includes(x.event.id));
    setIndex(firstNew >= 0 ? firstNew : 0);
    setAnswer(null);
    setPhase('idle');
  };

  return (
    <Sheet label="Kudos proposals" onClose={onClose} className="kd-proposal">
      <div
        key={e.id}
        className="enter"
        onTouchStart={(ev) => (touchX.current = ev.touches[0].clientX)}
        onTouchEnd={(ev) => {
          if (justSaved || touchX.current === null) return;
          const dx = ev.changedTouches[0].clientX - touchX.current;
          if (dx < -50) go(i + 1);
          if (dx > 50) go(i - 1);
          touchX.current = null;
        }}
      >
        <div className={s.top}>
          <div className="kd-proposal-who">
            <LaneMark />
            <span className="kd-label">{status ? 'Your weekend' : full ? 'Waitlist open' : 'Kudos found a fit'}</span>
          </div>
          <div className={s.pager}>
            {!status && <span className="kd-label kd-num" aria-live="polite">
              {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>}
            <button className="icon-btn" onClick={onClose} aria-label="Close">
              <X weight="light" />
            </button>
          </div>
        </div>

        {isNew && <div className={`kd-label ${s.note}`}>{BOOST_NOTES[state.lastAdjust!.boost]}</div>}

        <h3>
          <EventTitle title={e.title} italic={e.titleItalic} />
        </h3>
        <p>{p.why}</p>

        <ul className="kd-facts">
          <li>
            <span className={`kd-label kd-label-muted ${s.factLabel}`}><Clock className="ui-icon" weight="light" aria-hidden="true" />When</span>
            <span className="kd-num">
              {weekday(e.day)} {e.start}–{e.end}
            </span>
          </li>
          <li>
            <span className={`kd-label kd-label-muted ${s.factLabel}`}><MapPin className="ui-icon" weight="light" aria-hidden="true" />Where</span>
            <span>{e.meetingPoint}</span>
          </li>
          <li>
            <span className={`kd-label kd-label-muted ${s.factLabel}`}><UsersThree className="ui-icon" weight="light" aria-hidden="true" />Group</span>
            <span className="kd-num">
              {full ? `Full — ${e.capacity} going, waitlist open` : `${e.going + Number(!!status)} going — ${e.goingSolo + Number(!!status)} arriving solo`}
            </span>
          </li>
        </ul>

        {phase === 'asking' ? (
          <div className={s.ask}>
            <div className="title">What was off?</div>
            <div className="body-s muted">Optional. Kudos uses it for the next one.</div>
            <div className={s.tags} role="group" aria-label="What was off">
              {DECLINE_REASONS.map((r) => (
                <button
                  key={r.boost}
                  className="kd-tag"
                  aria-pressed={answer === r.boost}
                  onClick={() => setAnswer(answer === r.boost ? null : r.boost)}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="kd-proposal-actions">
              <button className="kd-btn" onClick={decline}>
                {answer ? 'Tell Kudos and skip' : 'Skip this one'}
              </button>
              <button className="kd-btn kd-btn-text" onClick={() => setPhase('idle')}>
                Back
              </button>
            </div>
          </div>
        ) : status ? (
          <div className={s.done}>
            {status === 'confirmed' && <div className="bar-row"><Attendees id={e.id} /><WeekendBib /></div>}
            {justSaved ? <div className="finish-line" /> : <div className={s.rule} />}
            <div className={`${s.doneRow} ${justSaved ? 'after-finish' : ''}`}>
              <span className={`kd-tag ${status === 'confirmed' ? 'kd-tag-go' : 'kd-tag-wait'}`} role="status">
                {status === 'confirmed' ? 'Confirmed' : 'Waitlist'}
              </span>
              <span className="body-s muted">
                {status === 'confirmed' ? 'Manage your RSVP in Details.' : 'You don’t have a confirmed spot.'}
              </span>
            </div>
            <div className={`kd-proposal-actions ${justSaved ? 'after-finish' : ''}`}>
              {total > 0 ? (
                <button className="kd-btn" onClick={() => go(0)}>
                  Next plan
                </button>
              ) : (
                <button className="kd-btn" onClick={onClose}>
                  Back to my weekend
                </button>
              )}
              <Link className="kd-btn kd-btn-text" to={`/event/${e.id}`} onClick={onClose}>
                Details
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="kd-proposal-actions">
              <button className="kd-btn kd-btn-lane" onClick={save} disabled={phase === 'saving'} aria-busy={phase === 'saving'}>
                {phase === 'saving' ? 'Saving…' : full ? 'Join the waitlist' : 'Save my spot'}
              </button>
              <button className="kd-btn kd-btn-text" onClick={() => setPhase('asking')} disabled={phase === 'saving'}>
                Not this one
              </button>
            </div>
            <p className="kd-fine">{cancelLine(e.price, full)}</p>
          </>
        )}

        {!status && total > 1 && phase !== 'asking' && (
          <div className={s.paging}>
            <button className="kd-btn kd-btn-text" onClick={() => go(i - 1)} disabled={i === 0}>
              Previous
            </button>
            <button className="kd-btn kd-btn-text" onClick={() => go(i + 1)} disabled={i === total - 1}>
              Next
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

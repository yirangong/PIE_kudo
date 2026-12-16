import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, ArrowUpRight, Check, ArrowsClockwise, X } from '@phosphor-icons/react';
import { ask, approve, buildPlan, emptyChat, type Conversation } from '../agent/planner';
import { dayNum, weekday } from '../agent/time';
import { Avatar } from '../components/Brand';
import { KudosFace } from '../components/KudosFace';
import { RunnerProfile } from '../components/RunnerProfile';
import { Sheet } from '../components/Sheet';
import { TabBar } from '../components/TabBar';
import { eventById, seed } from '../data';
import type { Runner } from '../data/runners';
import { useStore } from '../state/store';
import s from './AskKudos.module.css';

function title(id: string) {
  const e = eventById(id)!;
  return [e.title, e.titleItalic].filter(Boolean).join(' ');
}

export function AskKudos() {
  const { state, race, now, update } = useStore();
  const chat = state.chats[race.id] ?? emptyChat();
  const [input, setInput] = useState('');
  const [pending, setPending] = useState('');
  const [step, setStep] = useState(0);
  const [review, setReview] = useState(false);
  const [selected, setSelected] = useState<Runner | null>(null);
  const current = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const plan = buildPlan(state, chat.rules);
  const { area, finish, picks, crew, saved, blocked } = plan;
  const days = dayNum(race.raceDay) - dayNum(now.day);
  const marathon = race.type === 'marathon';
  const first = !chat.turns.length;
  const draft = chat.planned && !chat.saved;
  const chosen = picks.filter(p => !chat.excluded.includes(p.event.id));
  const waitCount = chosen.filter(p => p.wait).length;
  const changeFinish = draft && finish !== race.commitments.find(c => !c.flexible && c.day === race.raceDay)?.end;
  const changeArea = draft && area.id !== state.profile.areaId;
  const canReview = draft && (chosen.length > 0 || changeFinish || changeArea);
  const requestedFriend = crew.find(c => c.runner.id === chat.rules.crew);
  const friend = crew.find(c => c.runner.events.some(id => {
    const e = eventById(id);
    return e?.raceId === race.id && !blocked.has(id) && !state.saved[id];
  })) ?? crew[0];
  const progress = ['Checking your race times', 'Matching pace and walking times', 'Looking for familiar faces'];
  const starters = ['Plan my weekend', marathon ? 'Find a shakeout' : 'Find a warm-up', 'Coffee after the race',
    'Meet solo athletes', ...(marathon ? ['Pasta night'] : ['Find recovery']), 'Surprise me'];
  const replies = [

    ...(marathon && !chat.rules.off.includes('sat') ? ['Keep Saturday free'] : []),
    ...(finish !== '16:30' ? ['I’ll finish at 16:30'] : []),
    'Free events only', 'Small groups', 'Find my crew', 'Try something else', 'Start over',
  ];
  const setChat = (next: Conversation) => update(st => ({ ...st, chats: { ...st.chats, [race.id]: next } }));

  useEffect(() => {
    if (!pending) return;
    const timers = [
      window.setTimeout(() => setStep(1), 470),
      window.setTimeout(() => setStep(2), 940),
      window.setTimeout(() => {
        update(st => ({ ...st, chats: { ...st.chats, [st.raceId]: ask(st, pending) } }));
        setPending('');
        setStep(0);
      }, 1450),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [pending, update]);

  useEffect(() => {
    if (!thread.current) return;
    if (!chat.turns.length && !pending) thread.current.scrollTop = 0;
    else if (chat.saved && !pending) thread.current.scrollTop = thread.current.scrollHeight;
    else current.current?.scrollIntoView({ block: 'start' });
  }, [chat.turns.length, chat.saved, pending]);

  function send(message: string) {
    if (!message.trim() || pending) return;
    field.current?.blur();
    setInput('');
    setPending(message.trim());
  }
  function toggle(id: string) {
    const excluded = chat.excluded.includes(id) ? chat.excluded.filter(x => x !== id) : [...chat.excluded,id];
    setChat({ ...chat, excluded });
  }
  const mood = pending ? 'thinking' : chat.saved ? 'party' : draft && picks.some(p => p.friends.length) ? 'found' : 'happy';

  return <>
    <header className={s.head}>
      {(!first || pending) && <KudosFace key={mood} mood={mood} />}
      <div><h1>Ask Kudos</h1><p className="body-s muted">{race.name} · Demo chat</p></div>
      {!first && <button className="icon-btn" disabled={!!pending} aria-label="New chat" title="New chat"
        onClick={() => { setChat(emptyChat()); setInput(''); }}><ArrowsClockwise /></button>}
    </header>
    <div ref={thread} className={`screen ${s.thread}`}>
      {first && !pending && <>
        <div className={s.poster}>
          <div className={s.art}>
            <span className={s.track} />
            <KudosFace />
            <div className={s.stamp}>{days > 0 ? days + (days === 1 ? ' day to go' : ' days to go') : days === 0 ? 'Race day' : 'After the finish'}</div>
          </div>
          <h2>Hey, {seed.user.name}.<br />What’s <em>the plan?</em></h2>
          <p className="body-s">{area.name} · {marathon ? state.profile.easyPace + ' /km easy' : 'HYROX'} · {finish} finish</p>
        </div>
        <div className={s.chips}>
          {starters.map(t => <button key={t} onClick={() => send(t)}>{t}{t === starters[0] && <ArrowUpRight weight="bold" />}</button>)}
        </div>
        {friend && <button className={s.memory} onClick={() => send('Find plans with ' + friend.runner.name)}>
          <Avatar name={friend.runner.name} large />
          <span><strong>Remember {friend.runner.name.split(' ')[0]}?</strong>
            <span className="body-s">You met in {friend.history[0].city}. Find a plan together.</span></span>
          <ArrowRight className="ui-icon" />
        </button>}
      </>}
      {chat.turns.map((turn,i) => {
        const last = i === chat.turns.length-1 && !pending;
        return <div key={i} ref={last ? current : null} className={s.exchange}>
          <p className={s.bubble}>{turn.request}</p>
          <p className={s.response} aria-live={last ? 'polite' : undefined}>{turn.reply}</p>
          {!last && !!turn.items.length && <p className={s.past}>{turn.items.map(id => eventById(id)!.title).join(' · ')}</p>}
        </div>;
      })}
      {pending ? <div ref={current} className={s.exchange}>
        <p className={s.bubble}>{pending}</p>
        <div className={s.thinking} role="status"><KudosFace mood="thinking" /><span>{progress[step]}…</span></div>
        <div className={s.progress}><span style={{ width: ((step+1)*100/3)+'%' }} /></div>
      </div> : <>
        {draft && <>
          {picks.some(p => p.wait && chat.excluded.includes(p.event.id)) && chat.turns[chat.turns.length-1].reply.includes('Want the waitlist?') &&
            <div className={s.chips}>
              <button onClick={() => send('Yes please')}>Yes please</button>
              <button onClick={() => send('No thanks')}>No thanks</button>
            </div>}
          <div className={s.summary}>
            <span className="kd-label">Weekend draft</span>
            <span>{area.name} · {finish} finish</span>
          </div>
          {requestedFriend && !picks.some(p => p.friends.some(f => f.runner.id === requestedFriend.runner.id)) && (
            <button className={s.memory} onClick={() => setSelected(requestedFriend.runner)}>
              <Avatar name={requestedFriend.runner.name} /> See {requestedFriend.runner.name}’s profile <ArrowUpRight />
            </button>
          )}
          {saved.map(e => <Link key={e.id} className={s.existing} to={'/event/'+e.id}>
            <span>{e.title} · {state.saved[e.id] === 'confirmed' ? 'Confirmed' : 'On waitlist'}
              {blocked.has(e.id) && <strong>{blocked.get(e.id)}. RSVP unchanged.</strong>}
            </span><ArrowUpRight />
          </Link>)}
          {picks.map(({event:e, wait, reason, friends},i) => {
            const on = !chat.excluded.includes(e.id);
            return <article key={e.id + chat.turns.length} className={s.card} style={{animationDelay:(i*90)+'ms'}}>
              <div className={s.split}>
                <span className="kd-label">{weekday(e.day)} · {e.start}–{e.end}</span>
                <span className={s.cost}>{wait ? 'Waitlist · ' : ''}{e.price ? '£'+e.price : 'Free'}</span>
              </div>
              <Link to={'/event/'+e.id} className={s.event}>{title(e.id)} <ArrowUpRight /></Link>
              <p className="body-s">{e.meetingPoint} · {e.walkMinutes[area.id]} min walk</p>
              <p className="body-s muted">{e.distanceKm ? e.distanceKm + ' km · ' : ''}{reason} · {e.goingSolo} coming solo</p>
              {friends.map(({runner,history}) => <button className={s.friend} key={runner.id} onClick={() => setSelected(runner)}>
                <Avatar name={runner.name} /><span>{runner.name.split(' ')[0]} from {history[0].city} is going</span><ArrowUpRight />
              </button>)}
              <div className={s.split}>
                <button className={s.select} aria-pressed={on} onClick={() => toggle(e.id)}>
                  {on && <Check weight="bold" />}{wait ? on ? 'Waitlist selected' : 'Include waitlist' : on ? 'In plan' : 'Add to plan'}
                </button>
                {!!chat.previous.length && <span className="kd-label muted">{chat.previous.includes(e.id) ? 'Kept' : 'New'}</span>}
              </div>
            </article>;
          })}

          <button className={s.change} onClick={() => field.current?.focus()}>Make some changes</button>
        </>}
        {chat.saved && <div className={s.receipt}>
          <KudosFace mood="party" /><h2>Weekend updated.</h2>
          <p className="body-s">{area.name} · {finish} finish</p>
          {chat.saved.map(id => <p key={id}>{eventById(id)!.title} · {state.saved[id] === 'waitlist' ? 'Waitlist' : state.saved[id] ? 'Confirmed' : 'Removed'}</p>)}
          <Link className="kd-btn" to="/weekend">See my weekend <ArrowRight /></Link>
        </div>}
        {!first && <div className={s.chips}>
          {(draft ? replies : starters).map(t => <button key={t} onClick={() => send(t)}>{t}</button>)}
        </div>}
      </>}
    </div>
    {canReview && !pending && <div className={s.review}>
      <span>{chosen.length ? `${chosen.length} selected${waitCount ? ' · ' + waitCount + ' waitlist' : ''}` : 'Details only'}</span>
      <button className="kd-btn kd-btn-lane" onClick={() => setReview(true)}>Review plan <ArrowRight /></button>
    </div>}
    <form className={s.composer} onSubmit={e => {e.preventDefault(); send(input);}}>
      <input ref={field} aria-label="Ask Kudos" maxLength={480} value={input} onChange={e => setInput(e.target.value)}
        placeholder={draft ? 'What would you change?' : 'Tell Kudos what you’re up for…'} />
      <button type="submit" aria-label="Send request" disabled={!input.trim() || !!pending}><ArrowUp weight="bold" /></button>
    </form>
    <TabBar />
    {selected && <RunnerProfile runner={selected} onClose={() => setSelected(null)} />}
    {review && <Sheet label="Review plan" onClose={() => setReview(false)}>
      <div className="bar-row"><h2 className="headline">One last look</h2><button className="icon-btn" aria-label="Close review" onClick={() => setReview(false)}><X /></button></div>
      <p className="body-s muted">Demo only. Existing RSVPs and invitations stay as they are.</p>
      {changeArea && <p className={s.line}>Update hotel area to {area.name}</p>}
      {changeFinish && <p className={s.line}>Update expected finish to {finish}</p>}
      {saved.filter(e => blocked.has(e.id)).map(e => <p className={s.line} key={e.id}>{e.title} · {blocked.get(e.id)}. RSVP unchanged.</p>)}
      {chosen.map(({event:e,wait}) => <div key={e.id} className={s.line}>
        <span className="kd-label">{wait ? 'Join waitlist' : 'Save spot'} · {weekday(e.day)} {e.start} · {e.price ? '£'+e.price : 'Free'}</span>
        <p className="title">{title(e.id)}</p>
      </div>)}
      <button className="kd-btn kd-btn-lane kd-btn-block" onClick={() => {
        update(st => approve(st, chosen.map(p => p.event.id)));
        setReview(false);
      }}>{chosen.length === 0 ? 'Update details' : waitCount === chosen.length ? 'Join waitlist' : waitCount ? 'Save spots and join waitlist' : 'Save my plan'}</button>
    </Sheet>}
  </>;
}

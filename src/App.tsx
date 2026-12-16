import { AskKudos } from './screens/AskKudos';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider, useStore } from './state/store';
import { PhoneShell } from './components/PhoneShell';
import { Welcome } from './screens/Welcome';
import { Onboarding } from './screens/Onboarding';
import { RaceHome } from './screens/RaceHome';
import { EventDetail } from './screens/EventDetail';
import { Explore } from './screens/Explore';
import { Runners } from './screens/Runners';
import { People } from './screens/People';
import type { ReactNode } from 'react';

/** Tabs need a profile; send first-timers through onboarding. */
function Onboarded({ children }: { children: ReactNode }) {
  const { state } = useStore();
  return state.onboarded ? <>{children}</> : <Navigate to="/" replace />;
}

export function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<PhoneShell />}>
            <Route index element={<Welcome />} />
            <Route path="onboarding/:step" element={<Onboarding />} />
            <Route path="weekend" element={<Onboarded><RaceHome /></Onboarded>} />
            <Route path="ask" element={<Onboarded><AskKudos /></Onboarded>} />
            <Route path="explore" element={<Onboarded><Explore /></Onboarded>} />
            <Route path="runners" element={<Onboarded><Runners /></Onboarded>} />
            <Route path="people" element={<Onboarded><People /></Onboarded>} />
            <Route path="event/:id" element={<EventDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}

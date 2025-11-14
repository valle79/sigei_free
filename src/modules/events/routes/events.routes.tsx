import { Route } from 'react-router-dom';
import { EventsPage } from '../pages/EventsPage';

export const eventsRoutes = (
  <Route path="eventos" element={<EventsPage />} />
);

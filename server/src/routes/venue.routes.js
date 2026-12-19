import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import * as venue from '../controllers/venue.controller.js';

const r = Router();
r.get('/', optionalAuth, venue.listVenues);
r.get('/mine', requireAuth, venue.myVenues);
r.post('/apply', requireAuth, venue.applyVenue);
r.get('/:id/history', requireAuth, venue.venueHistory);
r.get('/:id/slots', optionalAuth, venue.listVenueSlots);
r.post('/:id/slots', requireAuth, venue.createVenueSlots);
r.post('/:id/slots/:slotId/book', requireAuth, venue.bookVenueSlot);
r.patch('/:id/slots/:slotId', requireAuth, venue.updateSlotStatus);
r.patch('/:id', requireAuth, venue.updateVenue);
r.get('/:id', optionalAuth, venue.getVenue);

export default r;

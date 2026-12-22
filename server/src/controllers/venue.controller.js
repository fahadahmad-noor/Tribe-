import Venue from '../models/Venue.js';
import TimeSlot from '../models/TimeSlot.js';
import Notification from '../models/Notification.js';

export async function listVenues(req, res) {
  const { sport } = req.query;
  const sportFilter = sport ? { sportsSupported: sport } : {};
  const access = req.userId
    ? { $or: [{ verificationStatus: 'VERIFIED' }, { ownerId: req.userId }] }
    : { verificationStatus: 'VERIFIED' };
  const venues = await Venue.find({ $and: [access, sportFilter] })
    .populate('ownerId', 'name')
    .sort({ name: 1 });
  return res.json({ venues });
}

export async function getVenue(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  const owner = venue.ownerId?.toString();
  const isOwner = req.userId && owner === req.userId;
  if (venue.verificationStatus !== 'VERIFIED' && !isOwner) return res.status(404).json({ error: 'Not found' });
  return res.json({ venue });
}

export async function applyVenue(req, res) {
  const { name, location, sportsSupported, amenities, pitches, description, contactPhone, contactEmail } = req.body;
  if (!name) return res.status(400).json({ error: 'Venue name is required' });
  const coords = location?.coordinates || [0, 0];
  const venue = await Venue.create({
    name,
    ownerId: req.userId,
    location: {
      type: 'Point',
      coordinates: [Number(coords[0]) || 0, Number(coords[1]) || 0],
      address: location?.address || '',
      city: location?.city || '',
      country: location?.country || '',
    },
    sportsSupported: sportsSupported || [],
    amenities: amenities || [],
    pitches: pitches || [],
    description: description || '',
    contactPhone: contactPhone || '',
    contactEmail: contactEmail || '',
    verificationStatus: 'PENDING',
  });
  return res.status(201).json({ venue });
}

export async function myVenues(req, res) {
  const venues = await Venue.find({ ownerId: req.userId }).sort({ createdAt: -1 });
  return res.json({ venues });
}

export async function updateVenue(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  if (venue.ownerId?.toString() !== req.userId) return res.status(403).json({ error: 'Forbidden' });

  const { bookingMode, pitches, description, contactPhone, contactEmail, amenities, sportsSupported } = req.body;
  if (bookingMode && ['INSTANT', 'REQUEST'].includes(bookingMode)) venue.bookingMode = bookingMode;
  if (Array.isArray(pitches)) venue.pitches = pitches;
  if (description !== undefined) venue.description = String(description);
  if (contactPhone !== undefined) venue.contactPhone = String(contactPhone);
  if (contactEmail !== undefined) venue.contactEmail = String(contactEmail);
  if (Array.isArray(amenities)) venue.amenities = amenities;
  if (Array.isArray(sportsSupported)) venue.sportsSupported = sportsSupported;

  await venue.save();
  return res.json({ venue });
}

export async function listVenueSlots(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  const isOwner = req.userId && venue.ownerId?.toString() === req.userId;
  if (venue.verificationStatus !== 'VERIFIED' && !isOwner) return res.status(404).json({ error: 'Not found' });

  const filter = { venueId: venue._id };
  if (req.query.pitchName) filter.pitchName = req.query.pitchName;
  if (req.query.status) filter.status = req.query.status;
  if (!isOwner) filter.startTime = { $gte: new Date() };

  const slots = await TimeSlot.find(filter)
    .sort({ startTime: 1 })
    .limit(200)
    .populate('bookedByUserId', 'name whatsappNumber')
    .lean();
  return res.json({ slots });
}

export async function createVenueSlots(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  if (venue.ownerId?.toString() !== req.userId) return res.status(403).json({ error: 'Forbidden' });

  const { pitchName, date, startHour = 8, endHour = 22, slotDurationHours = 2, timezone = 'Asia/Karachi' } = req.body;
  if (!pitchName || !date) return res.status(400).json({ error: 'pitchName and date are required' });

  const base = new Date(date);
  if (Number.isNaN(base.getTime())) return res.status(400).json({ error: 'Invalid date' });

  const step = Math.max(1, Number(slotDurationHours) || 2);
  const docs = [];
  for (let h = Number(startHour); h < Number(endHour); h += step) {
    const startTime = new Date(base);
    startTime.setHours(h, 0, 0, 0);
    const endTime = new Date(startTime);
    endTime.setHours(h + step, 0, 0, 0);
    docs.push({ venueId: venue._id, pitchName, startTime, endTime, timezone, status: 'AVAILABLE' });
  }
  const slots = await TimeSlot.insertMany(docs);
  return res.status(201).json({ slots });
}

export async function updateSlotStatus(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  if (venue.ownerId?.toString() !== req.userId) return res.status(403).json({ error: 'Forbidden' });

  const { status } = req.body;
  if (!['AVAILABLE', 'MAINTENANCE'].includes(status)) {
    return res.status(400).json({ error: 'Status must be AVAILABLE or MAINTENANCE' });
  }
  const slot = await TimeSlot.findOneAndUpdate(
    { _id: req.params.slotId, venueId: venue._id, status: { $ne: 'BOOKED' } },
    { status },
    { new: true }
  );
  if (!slot) return res.status(404).json({ error: 'Slot not found or already booked' });
  return res.json({ slot });
}

export async function bookVenueSlot(req, res) {
  const io = req.app.get('io');
  const venue = await Venue.findById(req.params.id);
  if (!venue || venue.verificationStatus !== 'VERIFIED') {
    return res.status(404).json({ error: 'Verified venue not found' });
  }

  const update = {
    status: 'BOOKED',
    bookedByUserId: req.userId,
    bookedByLobbyId: req.body?.lobbyId || null,
  };

  const slot = await TimeSlot.findOneAndUpdate(
    { _id: req.params.slotId, venueId: venue._id, status: 'AVAILABLE' },
    update,
    { new: true }
  ).populate('bookedByUserId', 'name whatsappNumber email');

  if (!slot) {
    return res.status(409).json({ error: 'Slot is no longer available' });
  }

  io?.to(`venue:${venue._id}`).emit('booking_received', slot.toObject());

  if (venue.ownerId && venue.ownerId.toString() !== req.userId) {
    const notif = await Notification.create({
      userId: venue.ownerId,
      type: 'BOOKING',
      title: `📅 New booking at ${venue.name}`,
      message: `${slot.pitchName} booked for ${new Date(slot.startTime).toLocaleString()}`,
      metadata: { venueId: venue._id, slotId: slot._id },
    });
    io?.to(`user:${venue.ownerId}`).emit('notification', notif.toObject());
  }

  return res.json({ slot });
}

export async function venueHistory(req, res) {
  const venue = await Venue.findById(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Not found' });
  if (venue.ownerId?.toString() !== req.userId) return res.status(403).json({ error: 'Forbidden' });

  const bookings = await TimeSlot.find({
    venueId: venue._id,
    status: { $in: ['BOOKED', 'MAINTENANCE'] },
  })
    .sort({ startTime: -1 })
    .limit(100)
    .populate('bookedByUserId', 'name whatsappNumber email')
    .populate('bookedByLobbyId', 'sport matchFormat status dateTime')
    .lean();

  return res.json({ bookings });
}

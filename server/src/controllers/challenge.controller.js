import Challenge from '../models/Challenge.js';
import Squad from '../models/Squad.js';
import Lobby from '../models/Lobby.js';
import Notification from '../models/Notification.js';

export async function listChallenges(req, res) {
  const rows = await Challenge.find({ status: 'OPEN' })
    .populate('proposingSquadId', 'name sport captainId')
    .sort({ createdAt: -1 });
  const challenges = rows.map((c) => {
    const o = c.toObject();
    return {
      ...o,
      challengerSquadId: o.proposingSquadId,
      proposedDateTime: o.proposedDate || o.createdAt,
      matchFormat: o.matchFormat ?? 5,
      message: o.message || '',
    };
  });
  return res.json({ challenges });
}

export async function createChallenge(req, res) {
  const { squadId, proposedDate, matchFormat, message } = req.body;
  if (!squadId) return res.status(400).json({ error: 'squadId is required' });
  const squad = await Squad.findById(squadId);
  if (!squad) return res.status(404).json({ error: 'Squad not found' });
  if (squad.captainId.toString() !== req.userId) return res.status(403).json({ error: 'Captain only' });

  const ch = await Challenge.create({
    sport: squad.sport,
    proposingSquadId: squad._id,
    proposedDate: proposedDate ? new Date(proposedDate) : new Date(Date.now() + 24 * 60 * 60 * 1000),
    matchFormat: Number(matchFormat) || 5,
    message: String(message || '').trim(),
    status: 'OPEN',
  });
  const populated = await Challenge.findById(ch._id).populate('proposingSquadId', 'name sport captainId');
  const o = populated.toObject();
  return res.status(201).json({
    challenge: {
      ...o,
      challengerSquadId: o.proposingSquadId,
      proposedDateTime: o.proposedDate || o.createdAt,
    },
  });
}

export async function acceptChallenge(req, res) {
  const io = req.app.get('io');
  const { squadId } = req.body;
  const ch = await Challenge.findById(req.params.id).populate('proposingSquadId', 'name sport captainId roster');
  if (!ch) return res.status(404).json({ error: 'Not found' });
  if (ch.status !== 'OPEN') return res.status(400).json({ error: 'Challenge is no longer open' });

  const squad = await Squad.findById(squadId);
  if (!squad || squad.captainId.toString() !== req.userId) return res.status(403).json({ error: 'Captain only' });
  if (ch.proposingSquadId._id.toString() === squadId) return res.status(400).json({ error: 'Cannot accept own' });

  ch.acceptingSquadId = squadId;
  ch.status = 'ACCEPTED';
  await ch.save();

  const matchDate = ch.proposedDate || new Date(Date.now() + 24 * 60 * 60 * 1000);
  const expiresAt = new Date(matchDate.getTime() + 2 * 60 * 60 * 1000);
  const confirmedIds = [...new Set([
    ch.proposingSquadId.captainId.toString(),
    squad.captainId.toString(),
  ])];

  const lobby = await Lobby.create({
    sport: ch.sport,
    matchFormat: ch.matchFormat || 5,
    dateTime: matchDate,
    expiresAt,
    description: `Squad vs Squad: ${ch.proposingSquadId.name} vs ${squad.name}${ch.message ? ` — ${ch.message}` : ''}`,
    organizerId: ch.proposingSquadId.captainId,
    confirmedPlayerIds: confirmedIds,
    totalSlots: Math.max(2, (ch.matchFormat || 5) * 2),
    openSlots: Math.max(0, (ch.matchFormat || 5) * 2 - confirmedIds.length),
    status: 'OPEN',
  });

  const notif = await Notification.create({
    userId: ch.proposingSquadId.captainId,
    lobbyId: lobby._id,
    type: 'CHALLENGE',
    title: `⚔️ ${squad.name} accepted your challenge!`,
    message: `Match lobby created for ${ch.proposingSquadId.name} vs ${squad.name}`,
    metadata: { lobbyId: lobby._id, challengeId: ch._id },
  });
  io?.to(`user:${ch.proposingSquadId.captainId}`).emit('notification', notif.toObject());

  return res.json({ challenge: ch, lobby });
}

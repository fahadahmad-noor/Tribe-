import { getIO } from '../config/socket.js';

export const emitToLobby = (lobbyId, event, data) => {
  try { getIO().to(`lobby:${lobbyId}`).emit(event, data); } catch {}
};

export const emitToFeed = (event, data) => {
  try { getIO().to('feed').emit(event, data); } catch {}
};

export const emitToUser = (userId, event, data) => {
  try { getIO().to(`user:${userId}`).emit(event, data); } catch {}
};

export const emitToVenue = (venueId, event, data) => {
  try { getIO().to(`venue:${venueId}`).emit(event, data); } catch {}
};

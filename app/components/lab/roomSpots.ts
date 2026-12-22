import { SPOTS, VIEWS, type SpotId } from './spots';

export type RoomSpotId = SpotId | 'pingpong' | 'whiteboard';

export const ROOM_SPOT_ORDER: RoomSpotId[] = ['pegboard', 'laptop', 'phone', 'scope', 'launchpad', 'clipboard', 'pingpong', 'whiteboard'];

export const ROOM_SPOTS: Record<RoomSpotId, { name: string; role: string; title: string; sub: string }> = {
  ...SPOTS,
  pingpong: {
    name: 'Ping-pong rig',
    role: 'In progress',
    title: 'Ping-pong machine',
    sub: 'The launcher my team built for our embedded systems lab. It goes on this table once it’s finished.',
  },
  whiteboard: {
    name: 'Whiteboard',
    role: 'What I’m on',
    title: 'On the whiteboard',
    sub: 'What I’m building and writing up right now.',
  },
};

// Camera framing for each object, in that object's local coordinates.
export const ROOM_VIEWS: Record<RoomSpotId, { pos: [number, number, number]; look: [number, number, number] }> = {
  ...VIEWS,
  pingpong: { pos: [0.25, 0.62, 0.95], look: [0, 0.16, 0] },
  whiteboard: { pos: [0.1, 0, 1.9], look: [0, 0, 0] },
};

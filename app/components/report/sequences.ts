export interface SequenceSpec {
  label: string;
  caption: string;
  actors: [id: string, title: string][];
  steps: { t?: string; from: string; to?: string; text: string; kind?: 'data' | 'fault'; lost?: boolean }[];
}

export const sequences: Record<string, SequenceSpec> = {
  'fleetbus-loss': {
    label: 'Losing the battery node, and getting it back',
    caption: 'Times marked “measured” come from the logic traces. I held the battery board’s reset for about 6.5 seconds.',
    actors: [['bat', 'Battery node'], ['bus', 'CAN bus'], ['body', 'Body node']],
    steps: [
      { t: 'every 100 ms', from: 'bat', to: 'body', text: '0x101 heartbeat, 0x200 status' },
      { t: '0 ms', from: 'bat', text: 'Reset held. The last frame just ended.', kind: 'fault' },
      { t: '+100 ms', from: 'bat', to: 'body', text: 'heartbeat never sent', kind: 'fault', lost: true },
      { t: '+519.6 ms', from: 'body', text: 'Limp home: fault light on, servo centered (measured)', kind: 'fault' },
      { t: 'reset off, 0 ms', from: 'bat', to: 'body', text: 'first new heartbeat' },
      { t: '+1010.3 ms', from: 'body', text: 'Back to normal after 1 s of good heartbeats (measured)' },
    ],
  },
  'pingpong-round': {
    label: 'One round over the UART link',
    caption: 'Every packet carries a start byte, type, length and checksum. A damaged byte costs one packet, and the parser picks up again at the next start byte.',
    actors: [['p', 'Player'], ['b', 'Board B'], ['a', 'Board A'], ['l', 'Launcher']],
    steps: [
      { t: '0 s', from: 'p', to: 'b', text: 'presses Start' },
      { from: 'b', to: 'a', text: 'ROUND_START' },
      { from: 'a', to: 'l', text: 'spin up, aim' },
      { t: 'every 100 ms', from: 'b', to: 'a', text: 'TARGET: side to aim at' },
      { t: '1.5 s', from: 'a', to: 'l', text: 'open gate, first ball' },
      { t: 'every 100 ms', from: 'a', to: 'b', text: 'STATUS: feeds, returns' },
      { t: '30 s', from: 'b', to: 'a', text: 'ROUND_STOP' },
      { from: 'a', to: 'l', text: 'motors off, center' },
      { from: 'b', to: 'p', text: 'final score' },
    ],
  },
  'fleetflight-failure': {
    label: 'The failing sequence on version 0.3.1',
    caption: 'Simulated time. The hub did its job. The inverter never heard it, and kept trusting the last command for a full second.',
    actors: [['bms', 'Battery manager'], ['hub', 'Hub'], ['inv', 'Inverter']],
    steps: [
      { t: 'before', from: 'hub', to: 'inv', text: 'discharge, repeated every 100 ms' },
      { t: '0 ms', from: 'hub', text: 'Link from hub to inverter drops', kind: 'fault' },
      { t: '0 ms', from: 'bms', to: 'hub', text: 'FAULT', kind: 'fault' },
      { t: '50 ms', from: 'hub', to: 'inv', text: 'STOP', kind: 'fault', lost: true },
      { t: '500 ms', from: 'inv', text: 'Still discharging. The limit is broken here.', kind: 'fault' },
      { t: '1050 ms', from: 'inv', text: 'Old command expires, inverter stops' },
    ],
  },
  'alarm-wifi': {
    label: 'Changing the hour from a browser',
    caption: 'The page doesn’t change the time itself. It shows whatever the clock last sent, so the page and the clock can’t drift apart.',
    actors: [['web', 'Web page'], ['esp', 'Wi-Fi module'], ['mcu', 'Clock']],
    steps: [
      { t: 'every 1 s', from: 'mcu', to: 'esp', text: 'mode, hour, minute, second' },
      { from: 'esp', to: 'web', text: 'same line, over a WebSocket' },
      { t: 'click', from: 'web', to: 'esp', text: '“2”, hour up' },
      { from: 'esp', to: 'mcu', text: '“2”, over UART' },
      { from: 'mcu', text: 'Hour changes on the next main-loop pass' },
      { t: 'within 1 s', from: 'mcu', to: 'web', text: 'the new time' },
    ],
  },
};

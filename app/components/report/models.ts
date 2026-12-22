export interface ModelSpec {
  alt: string;
  caption: string;
  // Boards get a view of the underside.
  board?: boolean;
  // Plain-English names for the parts a reader is likely to click.
  notes?: Record<string, string>;
  // The same board with different parts fitted.
  variants?: { label: string; hidden: string[] }[];
}

const onlyA = ['C12', 'C13', 'C14', 'C15', 'D3', 'D4', 'J2', 'J9', 'J10', 'J11', 'J12', 'J13', 'J23', 'JP2', 'JP3', 'Q1', 'Q2', 'Q3', 'SW4', 'U3', 'R8', 'R9', 'R10', 'R11', 'R12', 'R13', 'R14', 'R15', 'R16', 'R17', 'R18', 'R28', 'J17', 'J18', 'J19', 'J20', 'J21', 'J22', 'R21', 'R22', 'R23'];
const onlyB = ['U4', 'JP5', 'JP6', 'SW3', 'J5', 'J14', 'J15', 'J16', 'R19', 'R20'];

export const models: Record<string, ModelSpec> = {
  pingpong: {
    board: true,
    alt: 'The ping-pong machine’s green circuit board with its microcontroller, display, connectors and power section',
    caption: 'Exported from the KiCad layout, revision 2.2. I designed revision 1.0, and a teammate extended it into this one. The board switch follows our parts-fitted list. The display, microcontroller, switch and white power connectors are simplified blocks.',
    notes: {
      U1: 'Microcontroller, MSPM0G3507. Its pins 14 to 16 were the dead servo lines.',
      U3: 'Servo buffer, 3.3 V in and 5 V out. Its inputs read 100 to 140 mV.',
      U2: '3.3 V regulator for the microcontroller',
      U4: 'LCD, only on Board B',
      U5: '3.3 V regulator for an optional Wi-Fi module',
      U6: 'Socket for an optional Wi-Fi module',
      Y1: '16 MHz crystal. The boot hang came from how long it was given to start.',
      J6: 'Link between the two boards: transmit, ground, receive',
      SW4: 'Main power switch, two poles',
      J1: '5 V input for logic and servos',
      J2: '5 V input for the motors',
      J9: 'Left flywheel motor',
      J10: 'Right flywheel motor',
      J23: '5 V output to Board B',
      J11: 'Pan servo',
      J12: 'Tilt servo',
      J13: 'Gate servo, which releases a ball',
      SW2: 'Stop button',
      SW3: 'Start button',
      J3: 'Debug and flashing header',
    },
    variants: [
      { label: 'All parts', hidden: [] },
      { label: 'Board A', hidden: onlyB },
      { label: 'Board B', hidden: onlyA },
    ],
  },
  machine: {
    alt: 'Model of the ping-pong machine on a folding table with a launcher, catch net and two circuit boards',
    caption: 'The planning model I used for layout and wiring, before the final build. Launcher and net dimensions are placeholders. A teammate designed the real launcher. The board positions and connector locations come from the KiCad files.',
  },
  buck: {
    board: true,
    alt: 'Buck converter circuit board with a BNC input, two power transistors and a large sense resistor',
    caption: 'Exported from our KiCad layout. The inductor is a simplified block.',
    notes: {
      IC1: 'TPS2832 gate driver',
      U1: 'TLV2372 current-sense amplifier',
      Q1: 'CSD18534KCS power MOSFET',
      Q2: 'CSD18534KCS power MOSFET',
      L1: '100 µH inductor',
      R1: '0.5 Ω current-sense resistor',
      PWM1: 'PWM input from the function generator',
      Vin1: 'Power input',
      Vout1: 'Output to the load',
      '10VD1': '10 V supply for the gate driver',
    },
  },
  invaders: {
    board: true,
    alt: 'Handheld game circuit board with a display, two joysticks, four buttons and six red lights',
    caption: 'Exported from the KiCad layout a teammate and I made. The display, joysticks and slider are simplified blocks. The TI LaunchPad plugs in underneath.',
    notes: {
      U1: 'Display. Our first board had the footprint for the wrong display.',
      U2: 'TI LaunchPad plugs in here from below',
      U3: 'MCP34119 audio amplifier',
      J1: 'Joystick',
      J8: 'Joystick',
      RV1: 'Slider',
      J2: 'Speaker',
    },
  },
  siggen: {
    board: true,
    alt: 'Signal generator circuit board with rounded notches, four push buttons, a blue knob, test pins and two red lights',
    caption: 'Exported from my KiCad layout. This board was designed but never built. The display plugs into the long header and isn’t shown.',
    notes: {
      U3: 'Microcontroller, MSPM0G3507',
      dac1: 'AD5300 DAC, driven over SPI',
      opamp1: 'AD8542 op-amp, which buffers the output',
      U2: 'LP2950 3.3 V regulator',
      U1: 'Header for the display',
      U4: 'Header for the temperature and humidity sensor. I drew this part’s symbol and footprint.',
      J7: 'Pins for a logic analyzer',
      RV1: 'Knob',
      J5: 'USB power input',
    },
  },
};

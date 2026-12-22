// A technology keeps its color across jobs, project previews and the reader.
const colors: Record<string, string> = {
  Python: 'gold',
  JavaScript: 'gold',
  'AWS CDK': 'gold',
  'AWS Lambda': 'gold',
  'AWS Fargate': 'gold',
  Fargate: 'gold',
  'Amazon S3': 'gold',
  'Amazon SQS': 'gold',
  'Power Electronics': 'gold',
  'C++17': 'violet',
  'C++23': 'violet',
  'GitHub Actions': 'violet',
  'Claude API': 'violet',
  Assembly: 'violet',
  Verilog: 'violet',
  'Framer Motion': 'violet',
  'Stable-Baselines3': 'violet',
  'Apps Script': 'violet',
  'Next.js': 'slate',
  Unix: 'slate',
  'Linux CLI': 'slate',
  x86: 'slate',
  'Operating Systems': 'slate',
  'three.js': 'slate',
  'Node.js': 'mint',
  FastAPI: 'mint',
  Bash: 'mint',
  'Google Sheets': 'mint',
  UART: 'mint',
  FreeRTOS: 'mint',
  React: 'mint',
  Pygame: 'mint',
  Splunk: 'mint',
  'PCB Design': 'mint',
  'OpenID Connect': 'mint',
  'USB HID': 'mint',
  'Chrome Extension': 'mint',
  MediaPipe: 'mint',
  Java: 'coral',
  MSPM0: 'coral',
  PyTorch: 'coral',
  Redis: 'coral',
  'Raspberry Pi Pico': 'coral',
  'Application Load Balancer': 'coral',
  CAN: 'coral',
  'AI2-THOR': 'coral',
  TensorBoard: 'coral',
};

export default function Technologies({ items }: { items: string[] }) {
  return (
    <ul className="tech-labels" aria-label="Technologies">
      {items.map((item) => (
        <li key={item} data-tone={colors[item] ?? 'blue'}>
          {item}
        </li>
      ))}
    </ul>
  );
}

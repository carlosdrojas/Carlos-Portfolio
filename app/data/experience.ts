export interface Experience {
  id: number;
  title: string;
  company: string;
  shortCompany?: string;
  location?: string;
  duration: string;
  description: string;
  technologies?: string[];
  achievements?: string[];
  type: 'work' | 'internship' | 'project' | 'education';
  logo?: string;
}

export const experiences: Experience[] = [
  {
    id: 4,
    title: "Software Engineer",
    company: "Debatable",
    logo: "/ink/debatable.png",
    duration: "September 2026 - November 2026",
    description: "Spearheaded Debatable 2.0, defining the spec and building the AWS platform to migrate a live product with 5,000+ users off Netlify.",
    technologies: ["AWS CDK", "AWS Fargate", "Application Load Balancer", "GitHub Actions", "OpenID Connect"],
    achievements: [
      "Built the AWS CDK stack on Fargate behind an internal Application Load Balancer, with 21 infrastructure tests running in CI on every pull request",
      "Migrated Debatable from Netlify to AWS, cutting monthly hosting costs from $340 to $120 (about 65%)",
      "Set up CI/CD with GitHub Actions OpenID Connect, a migration step on the new image, and a /v1/version verification gate, cutting deploy time from 12 to 4 minutes"
    ],
    type: "work"
  },
  {
    id: 3,
    title: "Software Development Engineer Intern",
    company: "Amazon",
    logo: "/AmazonLogo.png",
    location: "Seattle, WA",
    duration: "May 2026 - August 2026",
    description: "Built a pipeline at Amazon Photos that turns photos of loved ones into birthday and Valentine’s Day videos, deployed for internal testing.",
    technologies: ["Java", "AWS Lambda", "Amazon S3", "AWS CDK", "DynamoDB"],
    achievements: [
      "Designed and implemented an automated greeting generation system, replacing a manual process with a rules-based pipeline",
      "Built automated customer eligibility identification using face clusters, relationship labels, and household classification to determine greeting card recipients across 8+ occasion types (birthdays, holidays, anniversaries)"
    ],
    type: "internship"
  },
  {
    id: 2,
    title: "Cybersecurity Intern",
    company: "UT RSOC",
    logo: "/ISOEmblem--White.png",
    location: "Austin, TX",
    duration: "April 2025 - August 2025",
    description: "Supported real-time security operations for the UT Austin network.",
    technologies: ["Linux CLI", "Python", "Bash", "Network Protocols", "Splunk"],
    achievements: [
      "Automated log parsing scripts to speed up incident triage",
      "Identified and escalated critical threats through Splunk searches and forensic analysis"
    ],
    type: "internship"
  },
  {
    id: 1,
    title: "Machine Learning Research Intern",
    company: "UTSA Unmanned Systems Lab",
    shortCompany: "UTSA",
    logo: "/utsa.png",
    location: "San Antonio, TX",
    duration: "January 2024 - August 2024",
    description: "Ran the Half-Cheetah experiments for an event-triggered reinforcement learning method that learns when a controller should send a new command, cutting communication on resource-constrained systems.",
    technologies: ["Python", "PyTorch", "Stable-Baselines3", "MuJoCo", "pandas", "Matplotlib", "TensorBoard"],
    achievements: [
      "Benchmarked event-triggered PPO (ATPPO) against standard PPO on MuJoCo Half-Cheetah using a modified Stable-Baselines3.",
      "Ran 90+ training configurations from Bash, grid-searching learning rate, rollout length, minibatch size, and clip range around RL Zoo–tuned defaults.",
      "Produced the Half-Cheetah reward and communication figures for an ACC 2025 paper: ATPPO stayed within ~10% of PPO's reward while skipping ~20% of control updates."
    ],
    type: "internship"
  },
];

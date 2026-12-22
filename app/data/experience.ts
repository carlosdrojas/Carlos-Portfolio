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
    location: "Austin, TX",
    duration: "September 2026 - November 2026",
    description: "Designed and built the AWS platform for Debatable 2.0, the next version of a live video-debate app. The existing app had 5,000+ users, including guests.",
    technologies: ["AWS CDK", "AWS Fargate", "PostgreSQL", "GitHub Actions", "OpenID Connect"],
    achievements: [
      "Wrote the design doc for a staged move to AWS, covering architecture, Postgres, security and a demo plan",
      "Built the infrastructure as code with 21 automated tests",
      "Set up releases that update the database, deploy, and confirm the new version is live. In a drill, rolling back took 201 seconds and the site stayed up"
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
    description: "Designed and shipped an automated greeting-card system for Amazon Photos that turns a customer's labeled loved ones into personalized videos. It reached production behind a feature flag, on for internal test accounts only.",
    technologies: ["Python", "Java", "AWS Lambda", "Amazon SQS", "Amazon S3", "AWS CDK"],
    achievements: [
      "Got two occasions, Valentine's Day and birthdays, working end to end",
      "Owned the full stack across 8 Python and Java packages: photo-selection logic, infrastructure and storage",
      "Designed release controls that keep the feature off except for approved accounts",
      "Drove a design doc through 2 review rounds and about 70 comment threads, changing 3 architecture decisions"
    ],
    type: "internship"
  },
  {
    id: 2,
    title: "Software Engineering Intern, Cybersecurity",
    company: "Texas Information Security Office",
    shortCompany: "ISO",
    logo: "/ISOEmblem--White.png",
    location: "Austin, TX",
    duration: "March 2025 - August 2025",
    description: "Built log-analysis tools and practiced incident response with UT Austin's security team.",
    technologies: ["Python", "Bash", "Linux CLI", "Splunk", "Wireshark"],
    achievements: [
      "Wrote Python tools and Linux scripts for log analysis, cutting investigation prep time by 40%",
      "Investigated 10+ simulated security incidents using Splunk logs, Wireshark captures and HTTP requests"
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

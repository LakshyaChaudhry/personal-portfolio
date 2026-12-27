import { buildWork, on } from '../domain/cards'
import type { CardDraft, ExperienceDraft } from '../domain/cards'
import { RL_OR_DATA_PAPER_URL } from '../content/papers'
import { varianceStarted } from '../content/role'

// Included only once `varianceStarted` is true. See src/content/role.ts.
const variance = {
  id: "exp-variance",
  title: "Variance",
  role: "Machine Learning Intern",
  period: "2027 – Present",
  tags: ["Machine Learning"],
  home: {
    title: "Variance",
    role: "Machine learning intern",
    period: "2027–present",
    href: "https://www.variance.com/",
  },
} as const satisfies ExperienceDraft

const experience = [
  ...(varianceStarted ? [variance] : []),
  {
    id: "exp-purdue",
    title: "Purdue University",
    role: "Undergraduate Researcher",
    period: "2026 – Present",
    tags: [
      "Advised by Dr. Ruqi Zhang",
    ],
    home: {
      title: "Purdue University",
      role: "Undergraduate researcher",
      period: "2026–present",
      note: "Long-horizon agentic RL with Prof. Ruqi Zhang",
    },
  },
  {
    id: "exp-0",
    title: "Cisco",
    role: "AI/ML Engineering Intern",
    period: "Summer 2026",
    tags: [
      "AI/ML",
    ],
    home: {
      title: "Cisco AI Defense",
      role: "AI/ML engineering intern",
      period: "2026",
    },
  },
  {
    id: "exp-mars",
    title: "Cambridge AI Safety Hub",
    role: "AI Research Fellow, MARS 5.0",
    period: "Jun 2026 – Present",
    tags: [
      "AI Control",
      "AI Security",
      "Alignment",
    ],
    home: {
      title: "Cambridge AI Safety Hub",
      role: "MARS research fellow",
      period: "2026",
    },
  },
  {
    id: "exp-1",
    title: "TrustCircle",
    role: "AI/ML Research Intern",
    period: "May 2025 – Aug 2025",
    tags: [
      "OpenAI",
      "MongoDB Atlas",
      "RAG",
      "Vector Search",
    ],
    home: {
      title: "TrustCircle",
      role: "Machine learning intern",
      period: "2025",
    },
  },
  {
    id: "exp-2",
    title: "Perplexity AI",
    role: "Campus Strategist",
    period: "Jan 2025 – May 2025",
    tags: [
      "Growth Strategy",
      "Data Analysis",
      "Campaign Management",
    ],
  },
  {
    id: "exp-3",
    title: "Corteva Agriscience",
    role: "AI/LLM Engineer + Researcher",
    period: "Aug 2024 – May 2025",
    tags: [
      "Azure Doc Intel",
      "Hybrid RAG",
      "React",
      "Graph DB",
    ],
  },
  {
    id: "exp-4",
    title: "TrustCircle",
    role: "Software Engineer Intern",
    period: "May 2024 – Aug 2024",
    tags: [
      "GPT-4o",
      "Azure",
      "Compliance",
      "NLP",
    ],
  },
] as const satisfies readonly ExperienceDraft[]

const cards = [
  {
    id: "res-rl-or-data",
    kind: "research",
    title: "Is it RL or Data? A Controlled Comparison of GRPO and Rejection-Sampling Fine-Tuning",
    summary: "GRPO beats a tuned rejection-sampling baseline by 10.9 points on held-out test problems with curated prompts. Iterated rejection-sampling fine-tuning, which resamples from the current policy, recovers about 30% of that gap.",
    tags: [
      "GRPO",
      "RFT",
      "Post-training",
      "Qwen3",
    ],
    status: { kind: 'preprint' },
    writeup: "rl-or-data",
    paper: RL_OR_DATA_PAPER_URL,
    code: "https://github.com/LakshyaChaudhry/rl-or-data",
    home: {
      title: "Is it RL or Data?",
      question: "How much of GRPO’s advantage survives when you train on the same prompts?",
      venue: "Preprint · 2026",
      opens: "Writeup",
    },
  },
  {
    id: "res-beyond-lie-detection",
    kind: "research",
    title: "Beyond Lie Detection: Sample-Level White-Box Auditing of Alignment Faking",
    summary: "Introduced a per-rollout labeling procedure separating alignment faking from plain lying and situational awareness. Probes trained on controlled synthetic AF data gain +28% AUROC and +33% AUPRC over existing lie-detection baselines.",
    tags: [
      "Mechanistic Interpretability",
      "Linear Probes",
      "PyTorch",
      "TransformerLens",
    ],
    status: { kind: 'accepted', venue: 'ICML 2026 TAIGR Workshop' },
    writeup: "beyond-lie-detection",
    paper: "https://openreview.net/forum?id=ZqavrFZsZm",
    code: "https://github.com/LakshyaChaudhry/bench-af",
    home: {
      title: "Beyond Lie Detection",
      question: "Can a model’s activations distinguish alignment faking from ordinary lying?",
      venue: "ICML 2026 · TAIGR Workshop",
      opens: "Writeup",
    },
  },
  {
    id: "res-sample-whitebox-af",
    kind: "research",
    title: "Sample-Level White-Box Detection of Alignment Faking",
    summary: "First systematic study of sample-level white-box AF detection. Shows truth probe directions drift substantially across fine-tuning lineage (+0.15–0.40 cosine similarity drop), motivating within-model probing for reliable detection.",
    tags: [
      "Mechanistic Interpretability",
      "Linear Probes",
      "PyTorch",
      "TransformerLens",
    ],
    status: { kind: 'accepted', venue: 'ICML 2026 Mechanistic Interpretability Workshop' },
    writeup: "beyond-lie-detection",
    paper: "https://openreview.net/forum?id=DwISGjooDa",
    code: "https://github.com/LakshyaChaudhry/bench-af",
    home: {
      title: "Sample-Level White-Box Detection of Alignment Faking",
      question: "How well do probes transfer between models after fine-tuning?",
      venue: "ICML 2026 · Mechanistic Interpretability Workshop",
      opens: "Paper",
    },
  },
  {
    id: "res-colm",
    kind: "research",
    title: "Don't Make the LLM Read the Graph: Make the Graph Think",
    summary: "Investigating whether belief graphs improve LLM cooperation in Hanabi across 3,000+ trials and four model families. Identified \"Planner Defiance\", a novel failure mode where LLMs override correct graph recommendations.",
    tags: [
      "Multi-Agent",
      "Hanabi",
      "Belief Graphs",
      "LLM Reasoning",
    ],
    status: { kind: 'preprint' },
    publishedOn: on('2025-11-01'),
    paper: "https://arxiv.org/abs/2604.23057",
    home: {
      title: "Don’t Make the LLM Read the Graph: Make the Graph Think",
      question: "Why do agents playing Hanabi ignore correct advice from a planner?",
      venue: "Preprint · 2026",
      opens: "Paper",
    },
  },
  {
    id: "proj-distill",
    kind: "project",
    title: "Distill",
    summary: "Agentic CLI that turns arXiv papers into structured, linked Obsidian notes using a 6-tool pipeline orchestrated by Claude's tool-calling API.",
    tags: [
      "Agents",
      "Azure Doc Intel",
      "Python",
      "CLI",
    ],
    writeup: "distill",
    code: "https://github.com/LakshyaChaudhry/Distill",
  },
  {
    id: "proj-synthbench",
    kind: "project",
    title: "SynthBench",
    summary: "Benchmarking text-to-image synthetic data vs. traditional augmentation for zero-shot visual classification. Achieved 81% accuracy with zero real training examples.",
    tags: [
      "Computer Vision",
      "Synthetic Data",
      "Zero-Shot",
      "PyTorch",
    ],
    writeup: "synthbench",
    code: "https://github.com/LakshyaChaudhry/SynthBench",
  },
  {
    id: "proj-signal",
    kind: "project",
    title: "Signal",
    summary: "Brutalist productivity tracker with a locally fine-tuned AI coach, trained on personal behavioral data and productivity literature. Runs entirely on Apple Silicon.",
    tags: [
      "MLX",
      "Llama",
      "Finetuning",
      "Data Synthesis",
    ],
    writeup: "signal-ai-coach",
  },
  {
    id: "proj-2",
    kind: "project",
    title: "Corteva SDS & Label Extractor LLM",
    summary: "Contracted by Corteva Agriscience to engineer a proprietary hybrid RAG system (Vector + Graph) for crop-protection data, improving research efficiency by ~80%.",
    tags: [
      "Hybrid RAG",
      "Azure Doc Intel",
      "React",
      "Graph DB",
    ],
    publishedOn: on('2025-05-01'),
    code: "https://github.com/LakshyaChaudhry",
  },
  {
    id: "proj-1",
    kind: "project",
    title: "Portfolio",
    summary: "Minimalist portfolio with dark mode",
    tags: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Canvas",
    ],
    publishedOn: on('2024-08-01'),
    code: "https://github.com/LakshyaChaudhry/personal-portfolio",
  },
] as const satisfies readonly CardDraft[]

/** Education and programs, newest first. */
export const programs = [
  { name: "Y Combinator", detail: "Startup School SF 2026", period: "2026" },
  { name: "Blue Dot Impact", detail: "Technical AI Safety Course", period: "2026" },
  { name: "NVIDIA", detail: "Building Multimodal AI Agents", period: "2026" },
] as const

export const { experienceRows, cardFaces } = buildWork({ experience, cards })

export type { CardFace, CardLink, ExperienceRow } from '../domain/cards'

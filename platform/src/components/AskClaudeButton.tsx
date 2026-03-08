import { ExternalLink } from 'lucide-react';
import type { Assignment } from '@/types';

function buildClaudeUrl(assignment: Assignment): string {
  const questionLines = assignment.questions
    .filter((q) => q.type !== 'section' && q.type !== 'resources' && q.type !== 'screenshot')
    .map((q, i) => `${i + 1}. ${q.label}`)
    .join('\n');

  const prompt = [
    `I'm working on a cloud/AWS learning assignment and need help. Here's the context:`,
    ``,
    `**Week ${assignment.weekNumber}: ${assignment.title}**`,
    assignment.description ? assignment.description : null,
    ``,
    `**Questions in this assignment:**`,
    questionLines,
    ``,
    `My question is: `,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
}

export function AskClaudeButton({ assignment }: { assignment: Assignment | null }) {
  function handleClick() {
    const url = assignment ? buildClaudeUrl(assignment) : 'https://claude.ai';
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <button
      title="Get help with this assignment on Claude.ai"
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 px-4 py-3 text-white text-sm font-medium shadow-lg transition-colors cursor-pointer"
    >
      {/* Official Anthropic logo mark */}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z" />
      </svg>
      Ask Claude
      <ExternalLink size={14} />
    </button>
  );
}

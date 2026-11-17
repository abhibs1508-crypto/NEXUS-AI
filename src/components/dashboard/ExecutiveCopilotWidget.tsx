'use client';

import React, { useState } from 'react';
import { Bot, Sparkles, Send, Loader2 } from 'lucide-react';
import { Card, CardTitle } from '../shared/Card';
import { Button } from '../shared/Button';
import { Badge } from '../shared/Badge';
import { dashboardService } from '../../services/dashboard.service';
import { cn } from '../../lib/utils';

export interface ExecutiveCopilotWidgetProps {
  className?: string;
}

export const ExecutiveCopilotWidget: React.FC<ExecutiveCopilotWidgetProps> = ({ className }) => {
  const [prompt, setPrompt] = useState('');
  const [activeQuery, setActiveQuery] = useState('Show workforce risks');
  const [response, setResponse] = useState<string>(
    'Executive Copilot Analysis: Retention risk remains low (3.8% exposure). Engineering has experienced a 12% flight risk uptick over the last 30 days due to competitive market compensation. Recommendation: Review salary benchmark bands for Staff-level engineers in Q4.'
  );
  const [isLoading, setIsLoading] = useState(false);

  const promptSuggestions = [
    'Show workforce risks',
    'Show retention concerns',
    'Identify promotion candidates',
    'Summarize hiring pipeline',
    'Predict staffing shortages',
  ];

  const handleAsk = async (queryText: string) => {
    if (!queryText.trim() || isLoading) return;
    setActiveQuery(queryText);
    setIsLoading(true);
    try {
      const answer = await dashboardService.askExecutiveCopilot(queryText);
      setResponse(answer);
    } catch {
      setResponse('Unable to complete Copilot inquiry. Please verify Ollama & Qdrant connection status.');
    } finally {
      setIsLoading(false);
      setPrompt('');
    }
  };

  return (
    <Card className={cn('p-5 space-y-4 border-[var(--accent-primary)]/30 bg-gradient-to-br from-[var(--surface-card)] to-[var(--surface-panel)] relative overflow-hidden', className)}>
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shadow-xs">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold">Executive Strategic Copilot</CardTitle>
              <span className="rounded bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] px-2 py-0.5 text-3xs font-mono font-semibold">
                Qwen2.5:7B &bull; Qdrant
              </span>
            </div>
            <p className="text-3xs text-[var(--text-secondary)]">Natural language strategic workforce inquiry</p>
          </div>
        </div>
        <Badge variant="accent" dot className="text-2xs font-semibold">
          Copilot Ready
        </Badge>
      </div>

      {/* Prompt Suggestions */}
      <div className="space-y-1.5">
        <span className="text-3xs uppercase font-semibold text-[var(--text-muted)] tracking-wider">
          Suggested Strategic Inquiries
        </span>
        <div className="flex flex-wrap gap-1.5">
          {promptSuggestions.map((sug, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(sug)}
              className={cn(
                'rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-2xs font-medium transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] text-left',
                activeQuery === sug
                  ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/40 font-semibold'
                  : 'bg-[var(--surface-panel)] text-[var(--text-secondary)]'
              )}
            >
              {sug}
            </button>
          ))}
        </div>
      </div>

      {/* Response Display Box */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 min-h-[90px] relative">
        <div className="flex items-center justify-between mb-2">
          <span className="text-3xs font-mono font-semibold text-[var(--text-muted)] uppercase flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[var(--accent-primary)]" />
            Query: &ldquo;{activeQuery}&rdquo;
          </span>
          {isLoading && (
            <span className="text-3xs font-mono text-[var(--accent-primary)] flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Reasoning...
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2 py-2">
            <div className="h-3 w-full bg-[var(--surface-panel)] rounded animate-pulse" />
            <div className="h-3 w-3/4 bg-[var(--surface-panel)] rounded animate-pulse" />
          </div>
        ) : (
          <p className="text-xs text-[var(--text-primary)] leading-relaxed font-sans">
            {response}
          </p>
        )}
      </div>

      {/* Interactive Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(prompt);
        }}
        className="flex items-center gap-2 pt-1"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Copilot a strategic workforce question..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] pr-12"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] px-1.5 py-0.5 text-3xs font-mono text-[var(--text-muted)]">
            ↵
          </kbd>
        </div>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={!prompt.trim() || isLoading}
          className="h-9 px-3 gap-1.5 text-2xs"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          Inquire
        </Button>
      </form>
    </Card>
  );
};

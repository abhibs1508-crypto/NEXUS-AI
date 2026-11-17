import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Input,
  PasswordInput,
  Select,
  Badge,
  MetricCard,
  EmptyState,
  ErrorState,
} from '../index';

const meta: Meta = {
  title: 'Design System / Control Center Primitives',
  parameters: {
    a11y: {
      element: '#storybook-root',
      manual: false,
    },
  },
};

export default meta;

export const ButtonGallery: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-6 p-6 bg-[var(--surface-canvas)]">
      <div className="text-sm font-semibold text-[var(--text-secondary)]">1. Button Variants & States</div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">Default Action</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Destructive</Button>
        <Button variant="primary" disabled>Disabled State</Button>
        <Button variant="primary" isLoading>Loading State</Button>
      </div>

      <div className="rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 text-xs text-[var(--text-secondary)]">
        <strong>Accessibility Notes:</strong> Full keyboard navigation with <code>Tab</code>, <code>Enter</code>, and <code>Space</code>. Focus ring is high-contrast orange (<code>#FF6B00</code>). When in loading state, <code>aria-busy="true"</code> is announced to screen readers.
      </div>
    </div>
  ),
};

export const FormInputsGallery: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-6 p-6 max-w-md bg-[var(--surface-canvas)]">
      <div className="text-sm font-semibold text-[var(--text-secondary)]">2. Form Input States</div>
      <Input label="Work Email Address" placeholder="alex.chen@nexusai.com" helperText="Corporate email required." />
      <PasswordInput label="Access Passphrase" placeholder="Enter secure passphrase" />
      <Input label="Invalid Field (Error State)" placeholder="user@invalid" error="A valid enterprise email domain is required." />
      <Input label="Disabled State" placeholder="Read-only field" disabled value="EMP-00042 (System Locked)" />
      <Select
        label="Department Routing"
        options={[
          { value: 'eng', label: 'Cloud Architecture & Engineering' },
          { value: 'hr', label: 'People Operations' },
          { value: 'fin', label: 'Workforce Finance' },
        ]}
      />
    </div>
  ),
};

export const MetricAndCardsGallery: StoryObj = {
  render: () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-[var(--surface-canvas)]">
      <MetricCard
        title="Active Headcount"
        value="1,240"
        delta={{ value: "+14 this month", trend: "up" }}
        subtitle="Global Workforce Roster"
      />
      <MetricCard
        title="Retention Flight Risk"
        value="4.2%"
        delta={{ value: "-1.1% vs Q3", trend: "down" }}
        subtitle="AI Attrition Engine"
      />
      <MetricCard
        title="Payroll Cycle Status"
        value="$1.42M"
        delta={{ value: "96.4% on budget", trend: "neutral" }}
        subtitle="October Disbursals"
      />
    </div>
  ),
};

export const BadgesAndSystemStates: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-6 p-6 max-w-xl bg-[var(--surface-canvas)]">
      <div className="text-sm font-semibold text-[var(--text-secondary)]">3. Status Badges</div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="accent" dot>Active Copilot</Badge>
        <Badge variant="success" dot>Present</Badge>
        <Badge variant="warning" dot>Late Arrival</Badge>
        <Badge variant="danger" dot>At Risk</Badge>
        <Badge variant="info">In Review</Badge>
        <Badge variant="default">DOC-2026</Badge>
      </div>

      <div className="text-sm font-semibold text-[var(--text-secondary)] mt-4">4. Empty & Error States</div>
      <EmptyState
        title="No Leave Applications"
        message="You have no pending leave applications awaiting approval."
        actionLabel="Apply for Leave"
        onAction={() => {}}
      />
      <ErrorState
        title="Vector Database Synchronization Failed"
        message="Unable to communicate with the Qdrant Cloud cluster."
        requestId="req-8f4e-2b10-6c9a"
        onRetry={() => {}}
      />
    </div>
  ),
};

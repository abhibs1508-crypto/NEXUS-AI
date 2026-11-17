import React from 'react';
import { Plus, UserPlus, FileUp, CalendarPlus, Sparkles } from 'lucide-react';
import { Dropdown, DropdownItem } from '../../shared/Dropdown';
import { Button } from '../../shared/Button';

export interface QuickActionsMenuProps {
  onNavigate?: (href: string) => void;
}

export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({ onNavigate }) => {
  const items: DropdownItem[] = [
    {
      id: 'quick-employee',
      label: 'Onboard New Employee',
      icon: <UserPlus className="h-3.5 w-3.5" />,
      onClick: () => onNavigate?.('/people/employees?action=new'),
    },
    {
      id: 'quick-leave',
      label: 'Apply for Leave',
      icon: <CalendarPlus className="h-3.5 w-3.5" />,
      onClick: () => onNavigate?.('/people/leave?action=new'),
    },
    {
      id: 'quick-doc',
      label: 'Upload Document',
      icon: <FileUp className="h-3.5 w-3.5" />,
      onClick: () => onNavigate?.('/operations/documents?action=upload'),
    },
    {
      id: 'sep-1',
      label: '',
      separator: true,
    },
    {
      id: 'quick-ai-query',
      label: 'New AI Policy Query',
      icon: <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />,
      onClick: () => onNavigate?.('/ai/hr-copilot'),
    },
  ];

  return (
    <Dropdown
      trigger={
        <Button
          variant="primary"
          size="sm"
          className="h-8 px-2.5 gap-1.5 text-xs shadow-none"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Action</span>
        </Button>
      }
      items={items}
      align="right"
    />
  );
};

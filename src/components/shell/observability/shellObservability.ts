/**
 * NEXUS AI Shell Observability & Client Telemetry
 */

export interface ShellTelemetryEvent {
  category: 'navigation' | 'search' | 'command_palette' | 'org_switch' | 'notification';
  action: string;
  label?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

class ShellObservability {
  private events: ShellTelemetryEvent[] = [];
  private maxEvents = 100;

  public track(event: Omit<ShellTelemetryEvent, 'timestamp'>): void {
    const fullEvent: ShellTelemetryEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    this.events.unshift(fullEvent);
    if (this.events.length > this.maxEvents) {
      this.events.pop();
    }

    if (process.env.NODE_ENV === 'development') {
      // Clean structured telemetry in dev console
      // console.debug(`[NEXUS Shell:${event.category}] ${event.action}`, event.metadata || '');
    }
  }

  public trackNavigationFailure(path: string, reason: string): void {
    this.track({
      category: 'navigation',
      action: 'navigation_failure',
      label: path,
      metadata: { reason },
    });
  }

  public trackSearchFailure(query: string, error: unknown): void {
    this.track({
      category: 'search',
      action: 'search_error',
      label: query,
      metadata: { error: String(error) },
    });
  }

  public trackCommandPaletteError(commandId: string, error: unknown): void {
    this.track({
      category: 'command_palette',
      action: 'command_execution_error',
      label: commandId,
      metadata: { error: String(error) },
    });
  }

  public trackOrgSwitchError(targetTenantId: string, error: unknown): void {
    this.track({
      category: 'org_switch',
      action: 'tenant_switch_failure',
      label: targetTenantId,
      metadata: { error: String(error) },
    });
  }

  public trackNotificationError(action: string, error: unknown): void {
    this.track({
      category: 'notification',
      action,
      metadata: { error: String(error) },
    });
  }

  public getRecentEvents(): readonly ShellTelemetryEvent[] {
    return this.events;
  }
}

export const shellObservability = new ShellObservability();

declare module '@storybook/react' {
  export type Meta<_T = unknown> = {
    title: string;
    component?: unknown;
    parameters?: Record<string, unknown>;
    argTypes?: Record<string, unknown>;
  };

  export type StoryObj<_T = unknown> = {
    render?: (args?: unknown) => unknown;
    args?: unknown;
    parameters?: Record<string, unknown>;
  };
}

declare module '@storybook/react-vite' {
  export type StorybookConfig = {
    stories: string[];
    addons?: string[];
    framework?: {
      name: string;
      options?: Record<string, unknown>;
    };
    docs?: {
      autodocs?: boolean | string;
    };
  };
}

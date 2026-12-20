import type { Output } from '@pulumi/pulumi';
import type { OutputValue, Stack } from '@pulumi/pulumi/automation/index.js';

export type DeploymentConfiguration<TProgramOutput = any> = {
  name: string;
  prerequisites?: (stack: Stack) => Promise<void>;
  config?: (stack: Stack) => Promise<void>;
  program: () => Promise<{
    [K in keyof TProgramOutput]: Output<TProgramOutput[K]> | TProgramOutput[K];
  }>;
  test: (output: {
    [K in keyof TProgramOutput]: Pick<OutputValue, 'secret'> & {
      value: TProgramOutput[K];
    };
  }) => Promise<void>;
};

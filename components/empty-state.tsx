import type { ReactElement, ReactNode } from "react";

import { Heading, Text } from "@/components/typography";

interface EmptyStateProps {
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
  readonly action: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps): ReactElement {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 text-center">
      <div aria-hidden="true" className="text-muted [&_svg]:size-12">
        {icon}
      </div>
      <Heading level={1}>{title}</Heading>
      <Text>{description}</Text>
      <div className="mt-2">{action}</div>
    </div>
  );
}

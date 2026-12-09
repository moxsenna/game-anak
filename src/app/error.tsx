"use client";

import { ErrorRecovery } from "@/components/ui/error-recovery";

export default function Error({ retry }: { retry: () => void }) {
  return <ErrorRecovery retry={retry} />;
}

"use client";

import { ErrorRecovery } from "@/components/ui/error-recovery";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0 }}>
        <title>Halaman belum tersedia | Logiko</title>
        <ErrorRecovery retry={retry} />
      </body>
    </html>
  );
}

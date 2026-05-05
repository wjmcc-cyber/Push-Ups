"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-center"
        richColors
        toastOptions={{
          style: {
            background: "#101012",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#fff"
          }
        }}
      />
    </>
  );
}

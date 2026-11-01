import { WifiOffIcon } from "lucide-react";

export default function () {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <WifiOffIcon className="text-muted-foreground size-10" />
      <h1 className="font-display text-3xl font-bold">You're offline</h1>
      <p className="text-muted-foreground max-w-xs text-sm">
        This page isn't available offline. Your current workout is saved on this
        device and will sync once you're back online.
      </p>
    </main>
  );
}

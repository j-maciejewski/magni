import { Suspense } from "react";

import { ProgressView } from "@/components/app";

export default function () {
  return (
    <Suspense>
      <ProgressView />
    </Suspense>
  );
}

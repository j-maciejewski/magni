import { Suspense } from "react";

import { ProgressTabs } from "@/components/app/ProgressTabs";

export default function () {
  return (
    <Suspense>
      <ProgressTabs />
    </Suspense>
  );
}

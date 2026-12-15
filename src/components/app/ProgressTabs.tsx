"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui";

import { ProgressView } from "./ProgressView";
import { SegmentedControl } from "./SegmentedControl";

/** The muscles tab is opt-in and carries ~44 KB of body outline paths */
const MuscleVolumeView = dynamic(
  () => import("./MuscleVolumeView").then((m) => m.MuscleVolumeView),
  {
    loading: () => (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10" />
        <Skeleton className="h-72" />
      </div>
    ),
  },
);

type Tab = "lifts" | "muscles";

/** Lift charts or weekly muscle volume; the tab lives in the URL */
export function ProgressTabs() {
  const t = useTranslations("progress");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: Tab = searchParams.get("view") === "muscles" ? "muscles" : "lifts";

  const setTab = (next: Tab) => {
    const params = new URLSearchParams(searchParams);
    if (next === "muscles") params.set("view", next);
    else params.delete("view");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-none font-semibold">
          {t("heading")}
        </h1>
        <SegmentedControl
          label={t("view")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "lifts", label: t("lifts") },
            { value: "muscles", label: t("muscles") },
          ]}
        />
      </div>
      {tab === "muscles" ? <MuscleVolumeView /> : <ProgressView />}
    </div>
  );
}

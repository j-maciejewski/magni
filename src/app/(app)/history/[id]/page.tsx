import { WorkoutDetail } from "@/components/app/WorkoutDetail";
import { api, HydrateClient } from "@/trpc/server";

export default async function ({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch on the server so the page arrives with the workout instead of
  // loading JS, then asking for it. A failed prefetch (bad id, someone else's
  // workout) is not cached, so the client still fetches it and shows not found.
  await api.workout.byId.prefetch({ id });

  return (
    <HydrateClient>
      <WorkoutDetail id={id} />
    </HydrateClient>
  );
}

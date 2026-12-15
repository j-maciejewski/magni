import { WorkoutDetail } from "@/components/app/WorkoutDetail";

export default async function ({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <WorkoutDetail id={id} />;
}

import { ExerciseDetail } from "@/components/app/ExerciseDetail";

export default async function ({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ExerciseDetail id={id} />;
}

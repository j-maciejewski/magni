import { ExerciseDetail } from "@/components/app";

export default async function ({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ExerciseDetail id={id} />;
}

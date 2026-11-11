import { RoutineEditor } from "@/components/app";

export default async function ({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <RoutineEditor id={id} />;
}

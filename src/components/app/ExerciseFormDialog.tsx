"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from "@/components/ui";
import {
  EQUIPMENT,
  type ExerciseFormValues,
  exerciseFormSchema,
  isCardio,
  MUSCLE_GROUPS,
} from "@/constants";
import { useErrorMessage } from "@/hooks";
import { cn } from "@/lib/utils";
import { api, type RouterOutputs } from "@/trpc/react";

/** The full row: the slim list leaves out the MuscleWiki link it edits */
type Exercise = RouterOutputs["exercise"]["byId"];

const emptyValues: ExerciseFormValues = {
  name: "",
  muscleGroup: "chest",
  secondaryMuscles: [],
  equipment: "barbell",
  isBodyweight: false,
  oneRepPerSet: false,
  musclewikiUrl: "",
  cue: "",
};

interface ExerciseFormDialogProps {
  /** Edits this exercise; creates a new one when omitted */
  exercise?: Exercise;
  onSaved?: (exercise: Exercise) => void;
  children: React.ReactNode;
}

export function ExerciseFormDialog({
  exercise,
  onSaved,
  children,
}: ExerciseFormDialogProps) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const [open, setOpen] = useState(false);
  const utils = api.useUtils();

  const form = useForm<ExerciseFormValues>({
    resolver: zodResolver(exerciseFormSchema),
    defaultValues: exercise
      ? {
          name: exercise.name,
          muscleGroup: exercise.muscleGroup,
          secondaryMuscles: exercise.secondaryMuscles,
          equipment: exercise.equipment,
          isBodyweight: exercise.isBodyweight,
          oneRepPerSet: exercise.oneRepPerSet,
          musclewikiUrl: exercise.musclewikiUrl ?? "",
          cue: exercise.cue ?? "",
        }
      : emptyValues,
  });

  const onSuccess = (saved: Exercise) => {
    void utils.exercise.invalidate();
    toast.success(
      exercise ? t("exerciseForm.updated") : t("exerciseForm.added"),
    );
    setOpen(false);
    if (!exercise) form.reset(emptyValues);
    onSaved?.(saved);
  };

  const onError = (error: { message: string }) =>
    toast.error(errorMessage(error));

  const create = api.exercise.create.useMutation({ onSuccess, onError });
  const update = api.exercise.update.useMutation({ onSuccess, onError });
  const isPending = create.isPending || update.isPending;

  const muscleGroup = useWatch({ control: form.control, name: "muscleGroup" });
  const cardio = isCardio(muscleGroup);

  // Cardio is logged as time and distance, so weight and reps don't apply
  const onSubmit = (values: ExerciseFormValues) => {
    const row = cardio
      ? { ...values, isBodyweight: false, oneRepPerSet: false }
      : values;
    if (exercise) update.mutate({ ...row, id: exercise.id });
    else create.mutate(row);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {exercise
              ? t("exerciseForm.editTitle")
              : t("exerciseForm.newTitle")}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("exerciseForm.name")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("exerciseForm.namePlaceholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="muscleGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("exerciseForm.muscleGroup")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MUSCLE_GROUPS.map((group) => (
                          <SelectItem key={group} value={group}>
                            {t(`muscleGroups.${group}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="equipment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("exerciseForm.equipment")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {EQUIPMENT.map((equipment) => (
                          <SelectItem key={equipment} value={equipment}>
                            {t(`equipment.${equipment}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            {!cardio && (
              <>
                <FormField
                  control={form.control}
                  name="secondaryMuscles"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t("exerciseForm.secondaryMuscles")}
                      </FormLabel>
                      <div className="flex flex-wrap gap-1.5">
                        {MUSCLE_GROUPS.filter(
                          (group) =>
                            group !== muscleGroup &&
                            !isCardio(group) &&
                            group !== "full_body",
                        ).map((group) => {
                          const on = field.value.includes(group);
                          return (
                            <button
                              key={group}
                              type="button"
                              aria-pressed={on}
                              onClick={() =>
                                field.onChange(
                                  on
                                    ? field.value.filter((g) => g !== group)
                                    : [...field.value, group],
                                )
                              }
                              className={cn(
                                "rounded-md border px-3 py-1 text-xs font-medium transition-colors",
                                on
                                  ? "border-primary bg-primary/15 text-primary"
                                  : "text-muted-foreground hover:bg-accent",
                              )}
                            >
                              {t(`muscleGroups.${group}`)}
                            </button>
                          );
                        })}
                      </div>
                      <FormDescription>
                        {t("exerciseForm.secondaryMusclesHint")}
                      </FormDescription>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isBodyweight"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
                      <div className="flex flex-col gap-1">
                        <FormLabel>{t("exerciseForm.bodyweight")}</FormLabel>
                        <FormDescription>
                          {t("exerciseForm.bodyweightHint")}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="oneRepPerSet"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-4 rounded-md border p-3">
                      <div className="flex flex-col gap-1">
                        <FormLabel>{t("exerciseForm.oneRepPerSet")}</FormLabel>
                        <FormDescription>
                          {t("exerciseForm.oneRepPerSetHint")}
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </>
            )}
            <FormField
              control={form.control}
              name="musclewikiUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("exerciseForm.tutorialLink")}</FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      inputMode="url"
                      placeholder="https://musclewiki.com/exercise/…"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("exerciseForm.cue")}</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={2}
                      placeholder={t("exerciseForm.cuePlaceholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {exercise ? t("common.save") : t("exerciseForm.add")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

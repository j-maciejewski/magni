"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "@/components/ui";
import { routineNameSchema } from "@/constants";

interface RoutineNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  defaultName?: string;
  isPending: boolean;
  onSubmit: (name: string) => void;
}

/** Asks for a routine name, for saving a new routine or renaming one */
export function RoutineNameDialog({
  open,
  onOpenChange,
  title,
  defaultName = "",
  isPending,
  onSubmit,
}: RoutineNameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {/* Content unmounts when closed, so the name resets on each open */}
        <NameForm
          defaultName={defaultName}
          isPending={isPending}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}

function NameForm({
  defaultName,
  isPending,
  onSubmit,
}: Pick<RoutineNameDialogProps, "isPending" | "onSubmit"> & {
  defaultName: string;
}) {
  const t = useTranslations();
  const [name, setName] = useState(defaultName);
  const parsed = routineNameSchema.safeParse(name);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (parsed.success) onSubmit(parsed.data);
      }}
    >
      <Input
        aria-label={t("routines.nameLabel")}
        placeholder={t("routines.namePlaceholder")}
        maxLength={50}
        value={name}
        onChange={(event) => setName(event.target.value)}
        autoFocus
      />
      <DialogFooter>
        <Button type="submit" disabled={!parsed.success || isPending}>
          {t("common.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}

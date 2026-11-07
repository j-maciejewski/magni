"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui";
import { Path } from "@/config";
import { authClient } from "@/lib/auth-client";

export function GoogleSignInButton() {
  const t = useTranslations("login");
  const [isPending, setIsPending] = useState(false);

  const signIn = async () => {
    setIsPending(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: Path.WORKOUT,
    });

    if (error) {
      setIsPending(false);
      toast.error(t("signInFailed"));
    }
  };

  return (
    <Button
      size="lg"
      variant="outline"
      className="h-14 w-full"
      onClick={signIn}
      disabled={isPending}
    >
      {isPending ? <Loader2Icon className="animate-spin" /> : <GoogleIcon />}
      {t("continueWithGoogle")}
    </Button>
  );
}

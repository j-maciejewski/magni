import type { Locale } from "@/i18n/config";

import { en, type Messages } from "./en";
import { pl } from "./pl";

export type { Messages };

export const messages: Record<Locale, Messages> = { en, pl };

import { getLocale, getTranslations } from "next-intl/server";

import { APP_NAME } from "@/consts";
import { isLocale } from "@/i18n/config";
import { getExerciseName } from "@/lib/exerciseText";
import { getFormat } from "@/lib/format";
import { formatClock } from "@/lib/utils";
import { messages } from "@/messages";
import { getSharedWorkout } from "@/server/api/routers/workout";
import { db } from "@/server/db";

import { color, Logo, OG_SIZE, renderOgImage, Wordmark } from "../../_og/brand";
import { summarizeSharedWorkout, type TopLift } from "./summary";

type Props = { params: Promise<{ shareId: string }> };

// Fixed at build time, so the default language; the card itself is localised
export const alt = `${APP_NAME} · ${messages.en.shared.title}`;
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * The link preview for a shared workout: date, totals and the top lifts. The
 * language is negotiated like the page, so a Polish chat gets a Polish card.
 */
export default async function ({ params }: Props) {
  const { shareId } = await params;
  const requested = await getLocale();
  const locale = isLocale(requested) ? requested : "en";
  const [workout, t, tShare, tSet, tMetrics] = await Promise.all([
    getSharedWorkout(db, shareId),
    getTranslations("shared"),
    getTranslations("share"),
    getTranslations("workoutDetail"),
    getTranslations("metrics"),
  ]);

  // Revoked or mistyped links still get a branded preview, never an error
  if (!workout) {
    return renderOgImage(
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          width: "100%",
        }}
      >
        <Logo size={180} />
        <span
          style={{ fontSize: 72, fontWeight: 700, letterSpacing: "-0.03em" }}
        >
          {APP_NAME}
        </span>
        <span style={{ fontSize: 34, color: color.muted }}>
          {t("notFound")}
        </span>
      </div>,
    );
  }

  const format = getFormat(locale);
  const summary = summarizeSharedWorkout(workout);

  const liftValue = (lift: TopLift) => {
    if (lift.kind === "cardio") {
      return [
        formatClock(lift.durationSeconds),
        lift.distanceKm > 0 && format.km(lift.distanceKm),
      ]
        .filter(Boolean)
        .join(" · ");
    }

    const weight = lift.exercise.isBodyweight
      ? lift.weightKg > 0
        ? tSet("bodyweightPlus", { weight: format.kg(lift.weightKg) })
        : tSet("bodyweight")
      : format.kg(lift.weightKg);

    return lift.exercise.oneRepPerSet ? weight : `${weight} × ${lift.reps}`;
  };

  const subtitle = [
    workout.startedAt.getFullYear(),
    workout.finishedAt &&
      format.duration(workout.startedAt, workout.finishedAt),
  ]
    .filter(Boolean)
    .join(" · ");

  const stats = [
    { label: t("volume"), value: format.kg(summary.volumeKg) },
    { label: t("sets"), value: format.number(summary.sets) },
    { label: t("exercises"), value: format.number(summary.exercises) },
  ];

  return renderOgImage(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        padding: "56px 64px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Wordmark size={56} />
        <span style={{ fontSize: 26, color: color.muted }}>{t("title")}</span>
      </div>

      <div style={{ display: "flex", flex: 1, gap: 48, marginTop: 40 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: summary.topLifts.length > 0 ? 500 : "100%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span
              style={{
                fontSize: 60,
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
              }}
            >
              {format.longDate(workout.startedAt)}
            </span>
            <span style={{ fontSize: 28, color: color.muted }}>{subtitle}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <div style={{ display: "flex", gap: 40 }}>
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <span style={{ fontSize: 22, color: color.muted }}>
                    {stat.label}
                  </span>
                  <span
                    style={{
                      fontSize: 42,
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            {summary.records > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  alignSelf: "flex-start",
                  gap: 12,
                  padding: "10px 22px 10px 18px",
                  borderRadius: 999,
                  fontSize: 28,
                  fontWeight: 600,
                  color: color.emberForeground,
                  backgroundImage: `linear-gradient(180deg, ${color.ember}, ${color.emberDeep})`,
                }}
              >
                <Trophy size={30} />
                {tShare("prs", { count: summary.records })}
              </div>
            )}
          </div>
        </div>

        {summary.topLifts.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              padding: "24px 32px 12px",
              borderRadius: 28,
              border: `1px solid ${color.border}`,
              backgroundColor: color.card,
            }}
          >
            <span style={{ marginBottom: 6, fontSize: 22, color: color.muted }}>
              {tMetrics("topSet")}
            </span>
            {summary.topLifts.map((lift, index) => (
              // Name above the set, so long (and Polish) names keep their room
              <div
                key={lift.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  padding: "10px 0",
                  borderTop: index > 0 ? `1px solid ${color.border}` : "none",
                }}
              >
                <span
                  style={{
                    display: "block",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    fontSize: 27,
                    fontWeight: 600,
                    lineHeight: 1.2,
                  }}
                >
                  {getExerciseName(lift.exercise, locale)}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 23, color: color.muted }}>
                    {liftValue(lift)}
                  </span>
                  {lift.hasRecord && (
                    <span
                      style={{
                        padding: "1px 10px",
                        borderRadius: 999,
                        fontSize: 16,
                        fontWeight: 700,
                        color: color.emberForeground,
                        backgroundColor: color.ember,
                      }}
                    >
                      {tSet("pr")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>,
  );
}

/** Lucide's trophy, the same mark the app puts next to PRs */
function Trophy({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

/**
 * Stable codes the server sends as a `TRPCError` message (and `workoutDraft`
 * returns), translated on the client under `errors.<code>`.
 */
export const ERROR_CODES = [
  "EXERCISE_CARDIO_LOCKED",
  "UNKNOWN_EXERCISE",
  "SET_TYPE_MISMATCH",
  "FIX_SETS",
  "NO_SETS",
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const isErrorCode = (value: unknown): value is ErrorCode =>
  ERROR_CODES.includes(value as ErrorCode);

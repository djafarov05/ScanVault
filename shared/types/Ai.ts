export type AiFunctionResult<TData> =
  | { ok: true; data: TData }
  | { ok: false; status: number | null; errorText: string | null };

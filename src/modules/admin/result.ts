export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

export const ok = <T>(data: T): ServiceResult<T> => ({ ok: true, data });
export const fail = <T = never>(error: string): ServiceResult<T> => ({ ok: false, error });

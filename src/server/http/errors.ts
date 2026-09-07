import { NextResponse } from "next/server";

export class HttpError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) {
    super(message);
  }
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }
  return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Algo interrompeu a investigação." } }, { status: 500 });
}

export async function readJsonBody(request: Request) {
  try {
    return await request.json() as unknown;
  } catch {
    throw new HttpError(400, "INVALID_JSON", "O corpo da solicitação não contém JSON válido.");
  }
}

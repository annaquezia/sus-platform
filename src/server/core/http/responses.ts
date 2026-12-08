import { NextResponse } from "next/server";

/**
 * API responses carry per-user or per-study data, so nothing in front of the
 * app (browser, proxy, CDN) may keep a copy.
 */
const NO_STORE = { "Cache-Control": "no-store" };

/** 200 with a JSON body. */
export function ok<TBody>(body: TBody): NextResponse<TBody> {
  return NextResponse.json(body, { status: 200, headers: NO_STORE });
}

/** 201 with the created resource. */
export function created<TBody>(body: TBody): NextResponse<TBody> {
  return NextResponse.json(body, { status: 201, headers: NO_STORE });
}

/** 204 for commands that return nothing. */
export function noContent(): NextResponse {
  return new NextResponse(null, { status: 204, headers: NO_STORE });
}

/** 200 with a UTF-8 CSV download. `filename` must be plain ASCII. */
export function csvFile(filename: string, content: string): NextResponse {
  return new NextResponse(content, {
    status: 200,
    headers: {
      ...NO_STORE,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

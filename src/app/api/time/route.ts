
import { getMongoliaTime, sendResponse } from "@/lib/response";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return sendResponse(
      "time",
      4001,
      "JSON body буруу байна.",
      [],
      400
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("action" in body) ||
    (body.action !== "time" && body.action !== "health")
  ) {
    return sendResponse(
      "time",
      4002,
      "action=time эсвэл action=health шаардлагатай.",
      [],
      400
    );
  }

  // HEALTH SERVICE
  if (body.action === "health") {
    return sendResponse(
      "health",
      0,
      "Backend service хэвийн ажиллаж байна.",
      [{ status: "healthy" }]
    );
  }

  // TIME SERVICE
  return sendResponse(
    "time",
    0,
    "Монголын цаг амжилттай авлаа.",
    [{ time: getMongoliaTime() }]
  );
}

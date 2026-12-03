import { eq } from "drizzle-orm";
import { db } from "@/db";
import { memberPhotos } from "@/db/schema";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p] = await db.select().from(memberPhotos).where(eq(memberPhotos.memberId, Number(id)));
  if (!p) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(p.data, "base64")), {
    headers: {
      "Content-Type": p.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
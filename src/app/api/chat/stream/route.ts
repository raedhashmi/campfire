import { NextRequest } from "next/server";
import { emitter } from "@/app/lib/emitter";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const groupId = req.nextUrl.searchParams.get("groupId");
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // 1. Define what to do when a message arrives on the "radio"
      const onMessage = (message: any) => {
        if (message.groupId === groupId) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(message)}\n\n`));
        }
      };

      // 2. Start listening
      emitter.on("new-message", onMessage);

      // 3. Keep-alive to prevent VPS timeouts
      const keepAlive = setInterval(() => {
        controller.enqueue(encoder.encode(':keepalive\n\n'));
      }, 25000);

      // 4. Cleanup when user closes the tab
      req.signal.onabort = () => {
        emitter.off("new-message", onMessage);
        clearInterval(keepAlive);
        controller.close();
      };
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}

interface Env {
  AI: Ai;
  CLEF_TOKEN?: string; // 可选：用于 Jev 客户端 Bearer 鉴权
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (env.CLEF_TOKEN) {
    const auth = request.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${env.CLEF_TOKEN}`) {
      return Response.json({ error: "unauthorized" }, { status: 401 });
    }
  }

  const body = (await request.json()) as any;
  const modelId = body?.model === "clef" ? "@cf/cloudflare/clef" : "@cf/cloudflare/clef-flash";

  const result = await env.AI.run(modelId as any, {
    model: body?.model ?? "clef-flash",
    state: body?.state,
    questions: body?.questions,
    ...(body?.images ? { images: body.images } : {}),
    ...(body?.videos ? { videos: body.videos } : {}),
  });

  return Response.json(result);
};

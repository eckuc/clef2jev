interface Env { AI: any; CLEF_TOKEN?: string; }

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    if (env.CLEF_TOKEN && request.headers.get("authorization") !== `Bearer ${env.CLEF_TOKEN}`) {
      return Response.json({ type: "error", message: "unauthorized" }, { status: 401 });
    }
    if (!env.AI) {
      return Response.json({ type: "error", message: "Missing AI binding (Settings>Bindings>Workers AI, name=AI), then redeploy" }, { status: 500 });
    }

    const body: any = await request.json().catch(() => null);
    if (!body?.questions) {
      return Response.json({ type: "error", message: "body must include questions" }, { status: 400 });
    }

    const modelId = body.model === "clef" ? "@cf/cloudflare/clef" : "@cf/cloudflare/clef-flash";
    const result = await env.AI.run(modelId, {
      model: body.model === "clef" ? "clef" : "clef-flash",
      state: body.state ?? "",
      questions: body.questions,
      ...(body.images ? { images: body.images } : {}),
      ...(body.videos ? { videos: body.videos } : {}),
    });
    return Response.json(result);
  } catch (e: any) {
    return Response.json({ type: "error", message: e?.message ?? String(e) }, { status: 500 });
  }
};

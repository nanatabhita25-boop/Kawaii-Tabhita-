const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function reply(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json"
    }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method === "GET") {
      return reply({
        success: true,
        message: "TABHITA STUDIO IMAGE API READY"
      });
    }

    if (request.method !== "POST") {
      return reply({
        success: false,
        error: "Gunakan metode POST"
      }, 405);
    }

    try {
      if (!env.AI) {
        throw new Error("Workers AI binding belum terhubung.");
      }

      const body = await request.json();
      const prompt = String(body.prompt || "").trim();

      if (!prompt) {
        return reply({
          success: false,
          error: "Prompt gambar masih kosong."
        }, 400);
      }

      const result = await env.AI.run(
        "@cf/black-forest-labs/flux-1-schnell",
        {
          prompt: prompt,
          steps: 4
        }
      );

      if (!result || !result.image) {
        throw new Error("Gambar belum berhasil dibuat.");
      }

      return reply({
        success: true,
        image: "data:image/jpeg;base64," + result.image,
        message: "Gambar berhasil dibuat!"
      });

    } catch (error) {
      return reply({
        success: false,
        error: error.message || "Terjadi kesalahan."
      }, 500);
    }
  }
};

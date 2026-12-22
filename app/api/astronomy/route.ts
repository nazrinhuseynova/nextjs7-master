import {
  ApiError,
  handle,
} from "@/lib/http";

export async function GET() {
  return handle(async () => {
    const apiKey =
      process.env.NASA_API_KEY ?? "DEMO_KEY";

    const url = new URL(
      "https://science.nasa.gov/wp-json/wp/v2/apod-basic/"
    );

    url.searchParams.set("api_key", apiKey);

    let response: Response;

    try {
      response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
    } catch {
      throw new ApiError(
        502,
        "External API unavailable"
      );
    }

    if (!response.ok) {
      throw new ApiError(
        502,
        "NASA API request failed"
      );
    }

    const result = await response.json();

    const data = Array.isArray(result)
      ? result[0]
      : result;

    if (!data || typeof data.title !== "string") {
      throw new ApiError(
        502,
        "Unexpected external API response"
      );
    }

    return Response.json({
      title: data.title,
      date: data.date,
      description: data.explanation,
      image: data.hdurl ?? data.url,
      mediaType: data.media_type,
    });
  });
}
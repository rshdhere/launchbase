import type { createReviewService } from "./reviews.service.ts";

// Mount at /reviews/:id and pass the decoded path parameter.
export function createReviewRoute(
  service: ReturnType<typeof createReviewService>,
) {
  return async function handleReview(request: Request, id: string) {
    if (request.method !== "GET") {
      return new Response(null, { status: 405, headers: { Allow: "GET" } });
    }

    const review = await service.getReview(id);
    if (!review) {
      return Response.json({ error: "Review not found" }, { status: 404 });
    }
    return Response.json(review);
  };
}

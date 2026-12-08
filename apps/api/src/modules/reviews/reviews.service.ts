export interface Review {
  id: string;
  rating: number;
  body: string;
}

// A Drizzle adapter can implement this lookup with a single-row query.
export function createReviewService(
  findById: (id: string) => Promise<Review | undefined>,
) {
  return {
    async getReview(id: string) {
      const review = await findById(id);
      if (!review) return undefined;
      return { id: review.id, rating: review.rating, body: review.body };
    },
  };
}

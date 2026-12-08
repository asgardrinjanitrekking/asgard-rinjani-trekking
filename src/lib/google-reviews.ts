export interface GoogleReviewAuthor {
  name: string;
  profileUrl: string | null;
  photoUrl?: string;
}

export interface GoogleReview {
  id: string;
  author: GoogleReviewAuthor;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  publishedAt?: string;
  googleMapsUrl?: string;
}

export function loadGoogleReviews(): readonly GoogleReview[] {
  return [];
}

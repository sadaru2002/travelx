import { useState } from 'react';
import type { TourDTO } from '@travelx/contracts';

const photosByCategory: Record<TourDTO['category'], string> = {
  Safari: '/photos/safari.jpg',
  Hiking: '/photos/hiking.jpg',
  Culture: '/photos/culture.jpg',
  'City Tour': '/photos/city.jpg',
  'Water Activity': '/photos/water.jpg',
  Adventure: '/photos/adventure.jpg',
  Other: '/photos/hiking.jpg'
};

export function TourImage({ tour, className, loading }: {
  tour: TourDTO;
  className: string;
  loading?: 'lazy';
}) {
  const [failedImage, setFailedImage] = useState<string>();
  const image = tour.imageDataUrl;
  const uploadedImage = image?.startsWith('data:image/') && image !== failedImage ? image : undefined;
  const fallback = photosByCategory[tour.category] ?? photosByCategory.Other;

  return (
    <img
      className={className}
      src={uploadedImage ?? fallback}
      alt=""
      loading={loading}
      decoding="async"
      onError={uploadedImage ? () => setFailedImage(uploadedImage) : undefined}
    />
  );
}

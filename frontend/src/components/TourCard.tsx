import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { TourDTO } from '@travelx/contracts';
import { formatCurrency } from '../utils/formatters.js';
import { TourImage } from './TourImage.js';

export function TourCard({ tour }: { tour: TourDTO }) {
  return (
    <article className="landing-tour-card">
      <Link to={`/tours/${tour.id}`} className="landing-tour-link">
        <TourImage tour={tour} className="landing-tour-image" loading="lazy" />
        <h3>{tour.title}</h3>
        <p>{tour.destination}</p>
        <div className="landing-tour-footer">
          <strong>{formatCurrency(tour.price, tour.currency)}</strong>
          <span>View tour <ArrowRight size={15} aria-hidden="true" /></span>
        </div>
      </Link>
    </article>
  );
}

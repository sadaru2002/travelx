import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock3, ArrowUpRight, UsersRound } from 'lucide-react';
import type { TourDTO } from '@travelx/contracts';
import { formatCurrency } from '../utils/formatters.js';

const sceneByCategory: Record<TourDTO['category'], string> = {
  Safari: 'safari', Hiking: 'hiking', Culture: 'culture', 'City Tour': 'city',
  'Water Activity': 'water', Adventure: 'adventure', Other: 'other'
};

export const TourCard: React.FC<{ tour: TourDTO }> = ({ tour }) => {
  const scene = sceneByCategory[tour.category] ?? 'other';
  return (
    <article className="tour-card">
      <Link to={`/tours/${tour.id}`} className={`tour-card-scene scene-${scene}`} aria-label={`Explore ${tour.title}`}>
        <span className="tour-badge">{tour.category}</span>
        <span className="card-arrow"><ArrowUpRight size={19} /></span>
      </Link>
      <div className="tour-card-body">
        <div className="tour-card-meta-line"><span><MapPin size={14} /> {tour.destination}</span><span><Clock3 size={14} /> {tour.durationHours} hours</span></div>
        <h3><Link to={`/tours/${tour.id}`}>{tour.title}</Link></h3>
        <p className="tour-card-description">{tour.description}</p>
        <div className="tour-card-footer"><div><span className="price-caption">STARTING FROM / PERSON</span><div className="tour-price">{formatCurrency(tour.price, tour.currency)}</div></div>
          <Link to={`/tours/${tour.id}`} className="tour-card-cta">View dates <ArrowUpRight size={16} /></Link></div>
        <span className="tour-card-footnote"><UsersRound size={13} /> Check upcoming availability before booking</span>
      </div>
    </article>
  );
};

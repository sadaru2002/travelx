import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin, Search, ShieldCheck } from 'lucide-react';
import { tourService } from '../services/tourService.js';
import { TourCard } from '../components/TourCard.js';
import { EmptyState } from '../components/EmptyState.js';
import { LoadingSpinner } from '../components/LoadingSpinner.js';
import { CATEGORIES } from '../utils/constants.js';

const categoryLabels: Partial<Record<(typeof CATEGORIES)[number], string>> = {
  'All experiences': 'All',
  'City Tour': 'City tours',
  'Water Activity': 'Water activities'
};

const destinations = [
  { name: 'Ella', title: 'Ella Highlands', photo: 'hiking' },
  { name: 'Minneriya', title: 'Minneriya National Park', photo: 'safari' },
  { name: 'Sigiriya', title: 'Sigiriya Rock Fortress', photo: 'culture' }
];

type Filters = { keyword: string; destination: string };
const emptyFilters: Filters = { keyword: '', destination: '' };

function TourSearch({ compact = false, filters, onChange, onSubmit }: {
  compact?: boolean;
  filters: Filters;
  onChange: (filters: Filters) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const prefix = compact ? 'catalog' : 'hero';
  return (
    <form className={`landing-search ${compact ? 'landing-search-compact' : ''}`} onSubmit={onSubmit}
      role="search" aria-label={compact ? 'Refine tour search' : 'Find a tour'}>
      <div className="landing-search-group">
        <label htmlFor={`${prefix}-keyword`}>Tour or activity</label>
        <div className="landing-input">
          <Search size={19} aria-hidden="true" />
          <input id={`${prefix}-keyword`} type="search" value={filters.keyword}
            placeholder={compact ? 'Tour or activity' : 'e.g. Safari, hiking, temple tour'}
            onChange={(event) => onChange({ ...filters, keyword: event.target.value })} />
        </div>
      </div>
      <div className="landing-search-group">
        <label htmlFor={`${prefix}-destination`}>Destination</label>
        <div className="landing-input">
          <MapPin size={19} aria-hidden="true" />
          <input id={`${prefix}-destination`} type="search" value={filters.destination}
            placeholder={compact ? 'Destination' : 'e.g. Colombo, Kandy, Ella'}
            onChange={(event) => onChange({ ...filters, destination: event.target.value })} />
        </div>
      </div>
      <button type="submit" className="button landing-search-button">
        {!compact && <Search size={20} aria-hidden="true" />} Search tours
      </button>
    </form>
  );
}

export function Home() {
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All experiences');

  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['tours', filters.keyword, category, filters.destination],
    queryFn: () => tourService.searchTours({
      q: filters.keyword || undefined,
      destination: filters.destination || undefined,
      category
    })
  });
  const hasFilters = Boolean(filters.keyword || filters.destination || category !== 'All experiences');

  const scrollToCatalog = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('explore')?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilters({ keyword: draft.keyword.trim(), destination: draft.destination.trim() });
    scrollToCatalog();
  };

  const resetFilters = () => {
    setDraft(emptyFilters);
    setFilters(emptyFilters);
    setCategory('All experiences');
  };

  const exploreDestination = (destination: string) => {
    const nextFilters = { keyword: '', destination };
    setDraft(nextFilters);
    setFilters(nextFilters);
    setCategory('All experiences');
    scrollToCatalog();
  };

  return (
    <>
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="shell">
          <div className="landing-hero-copy">
            <h1 id="landing-title">Find your next tour</h1>
            <p>Explore Sri Lanka with independent tour operators.</p>
            <TourSearch filters={draft} onChange={setDraft} onSubmit={search} />
            <p className="landing-trust"><ShieldCheck size={20} aria-hidden="true" /> Approved tour operators</p>
          </div>
        </div>
        <div className="landing-hero-art" aria-hidden="true" />
      </section>

      <section id="explore" className="shell landing-catalog" aria-labelledby="catalog-title">
        <TourSearch compact filters={draft} onChange={setDraft} onSubmit={search} />
        <div className="landing-catalog-heading">
          <h2 id="catalog-title">Browse experiences</h2>
          {hasFilters && <button type="button" className="landing-text-button" onClick={resetFilters}>Clear filters</button>}
        </div>
        <div className="landing-categories" role="group" aria-label="Filter by category">
          {CATEGORIES.map((item) => (
            <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
              {categoryLabels[item] ?? item}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-busy={isFetching}>
          {isPending ? <LoadingSpinner message="Finding experiences…" /> : data?.tours.length ? (
            <div className="landing-grid">{data.tours.map((tour) => <TourCard key={tour.id} tour={tour} />)}</div>
          ) : (
            <>
              {isError ? (
                <div className="landing-catalog-status">
                  <p>Live tours are temporarily unavailable.</p>
                  <button type="button" className="landing-text-button" onClick={() => void refetch()} disabled={isFetching}>
                    Try again
                  </button>
                </div>
              ) : (
                <EmptyState title={hasFilters ? 'No matching experiences' : 'No tours available yet'}
                  description={hasFilters ? 'Try another search or browse all experiences.' : 'Check back for tours from local operators.'}
                  actionText={hasFilters ? 'Show all experiences' : undefined} onAction={resetFilters} />
              )}
              {!hasFilters && (
                <div className="landing-destinations">
                  <h3>Destination inspiration</h3>
                  <div className="landing-grid">
                    {destinations.map(({ name, title, photo }) => (
                      <button key={name} type="button" className="landing-destination" onClick={() => exploreDestination(name)}>
                        <img src={`/photos/${photo}.jpg`} alt="" loading="lazy" decoding="async" />
                        <span>{title} <ArrowRight size={17} aria-hidden="true" /></span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="shell landing-booking" id="booking" aria-labelledby="booking-title">
        <div className="landing-booking-panel">
          <h2 id="booking-title">How booking works</h2>
          <ol>
            <li><span>Find a tour</span></li>
            <li><span>Choose a departure</span></li>
            <li><span>Request seats<small>The operator reviews your request.</small></span></li>
          </ol>
        </div>
      </section>
    </>
  );
}

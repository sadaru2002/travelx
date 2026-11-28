import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, ArrowRight, ShieldCheck, CalendarDays, MapPin, Compass, SlidersHorizontal, X, RefreshCcw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { tourService } from '../services/tourService.js';
import { TourCard } from '../components/TourCard.js';
import { EmptyState } from '../components/EmptyState.js';
import { InlineError } from '../components/InlineError.js';
import { LoadingSpinner } from '../components/LoadingSpinner.js';
import { CATEGORIES } from '../utils/constants.js';

export const Home: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All experiences');
  const [destination, setDestination] = useState('');
  const [activeDestination, setActiveDestination] = useState('');

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    queryKey: ['tours', activeQuery, selectedCategory, activeDestination],
    queryFn: () => tourService.searchTours({
      q: activeQuery || undefined,
      destination: activeDestination || undefined,
      category: selectedCategory
    })
  });
  const hasFilters = Boolean(activeQuery || activeDestination || selectedCategory !== 'All experiences');
  const resetFilters = () => {
    setSearchTerm(''); setActiveQuery(''); setDestination(''); setActiveDestination('');
    setSelectedCategory('All experiences');
  };
  const search = (event: React.FormEvent) => {
    event.preventDefault();
    setActiveQuery(searchTerm.trim());
    setActiveDestination(destination.trim());
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <section className="hero">
        <div className="shell hero-content">
          <div className="hero-text">
            <span className="hero-kicker"><Sparkles size={15} /> DISCOVER SRI LANKA, YOUR WAY</span>
            <h1 className="serif">Go beyond the <em>ordinary.</em></h1>
            <p>Unforgettable local experiences, thoughtfully planned. Explore tours from independent operators and find your next adventure with confidence.</p>
            <form className="hero-search" onSubmit={search} role="search" aria-label="Search tours">
              <div className="hero-field">
                <Search size={19} aria-hidden="true" />
                <label className="sr-only" htmlFor="tour-keyword">Search tours</label>
                <input id="tour-keyword" type="search" placeholder="What would you like to explore?" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
              <div className="hero-field hero-destination">
                <MapPin size={18} aria-hidden="true" />
                <label className="sr-only" htmlFor="tour-destination">Destination</label>
                <input id="tour-destination" placeholder="Destination" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </div>
              <button type="submit" className="button button-primary hero-submit"><Search size={17} /> Search</button>
            </form>
            <div className="hero-trust"><span><ShieldCheck size={17} /> Approved tour operators</span><span><CalendarDays size={17} /> See available departure dates</span></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-scene" />
            <div className="hero-visual-caption"><span className="hero-visual-marker"><Compass size={18} /></span><div><strong>Your next story starts here</strong><small>Local experiences · Real departures</small></div></div>
            <span className="hero-visual-spark">EXPLORE MORE</span>
          </div>
        </div>
      </section>

      <section className="shell discovery-section" id="explore">
        <div className="section-heading">
          <div><span className="eyebrow">FIND YOUR NEXT EXPERIENCE</span><h2 className="serif">Where will you go next?</h2><p>Browse experiences and choose a departure that works for you.</p></div>
          <Link to="/about" className="section-about-link">How TravelX works <ArrowRight size={16} /></Link>
        </div>
        <div className="filters-heading"><span><SlidersHorizontal size={16} /> Explore by category</span>{hasFilters && <button type="button" className="clear-filters" onClick={resetFilters}><X size={15} /> Clear filters</button>}</div>
        <div className="category-row" aria-label="Filter by category">
          {CATEGORIES.map((category) => (
            <button type="button" key={category} className={`category-chip ${selectedCategory === category ? 'active' : ''}`}
              aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>{category}</button>
          ))}
        </div>
        <div className="results-heading">
          <div><h3>{hasFilters ? 'Search results' : 'All experiences'}</h3><span aria-live="polite">{isLoading ? 'Loading experiences…' : error ? 'Unable to load tours' : `${data?.tours.length ?? 0} experience${data?.tours.length === 1 ? '' : 's'} available`}</span></div>
          <button type="button" className="refresh-button" onClick={() => void refetch()} disabled={isFetching} aria-label="Refresh tours"><RefreshCcw size={16} className={isFetching ? 'spinning' : ''} /> Refresh</button>
        </div>
        {isLoading ? <LoadingSpinner message="Finding great experiences…" /> : error ? (
          <div className="results-error"><InlineError message={(error as Error).message} /><button className="button button-secondary" onClick={() => void refetch()}>Try again</button></div>
        ) : data?.tours.length ? (
          <div className="tour-grid">{data.tours.map((tour) => <TourCard key={tour.id} tour={tour} />)}</div>
        ) : (
          <div className="empty-results"><EmptyState title="No matching experiences yet" description="Try another destination or category, or check back when operators publish new tours." /><button className="button button-secondary" onClick={resetFilters}>Show all experiences</button></div>
        )}
      </section>

      <section className="experience-steps"><div className="shell experience-steps-grid"><div><span className="eyebrow">SIMPLE FROM START TO FINISH</span><h2 className="serif">Less planning. More exploring.</h2></div><div className="experience-step"><span>01</span><strong>Find your experience</strong><p>Search tours and compare options.</p></div><div className="experience-step"><span>02</span><strong>Choose a date</strong><p>See upcoming departures and available seats.</p></div><div className="experience-step"><span>03</span><strong>Request your booking</strong><p>Get updates when the operator confirms.</p></div></div></section>
    </>
  );
};

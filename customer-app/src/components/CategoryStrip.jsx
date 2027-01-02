import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './CategoryStrip.css';

export default function CategoryStrip({ categories, activeCategory, onSelect }) {
  const scrollRef = useRef(null);

  function scrollByAmount(delta) {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  }

  return (
    <section className="section category-section" aria-label="Food categories">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">What&apos;s on your mind?</h2>
            <p className="section-subtitle">Explore curated cravings delivered fast</p>
          </div>
          <div className="carousel-arrows">
            <button type="button" className="carousel-btn" onClick={() => scrollByAmount(-320)} aria-label="Scroll categories left">
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="carousel-btn" onClick={() => scrollByAmount(320)} aria-label="Scroll categories right">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="category-scroll no-scrollbar" ref={scrollRef}>
          {categories.map((cat) => {
            const isActive = activeCategory?.toLowerCase() === cat.query.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-card ${isActive ? 'active' : ''}`}
                onClick={() => onSelect(isActive ? '' : cat.query)}
              >
                <div className="category-img-wrap">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                </div>
                <span className="category-name">{cat.name}</span>
                <span className="category-tagline">{cat.tagline}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

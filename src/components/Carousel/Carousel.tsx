import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CarouselProps<T> = {
  title?: string;
  headerAction?: React.ReactNode;
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  visibleCount?: number;
  prevIcon?: React.ReactNode;
  nextIcon?: React.ReactNode;
  wrapperClassName?: string;
};

export const Carousel = <T,>({
  title,
  headerAction,
  items,
  renderItem,
  className = "",
  wrapperClassName = "",
  visibleCount = 4,
  prevIcon = <ChevronLeft />,
  nextIcon = <ChevronRight />,
}: CarouselProps<T>) => {
  const viewPortRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: "left" | "right") => {
    const viewport = viewPortRef.current;
    const track = trackRef.current;
    if (!track || !viewport) return;
    const itemWidth = track.clientWidth / visibleCount;
    viewport.scrollBy({
      left: direction === "left" ? -itemWidth : itemWidth,
      behavior: "smooth",
    });
  };

  return (
    <section className={`section ${wrapperClassName}`}>
      {(title || headerAction) && (
        <header className="section__header">
          {title && <h2>{title}</h2>}
          {headerAction}
        </header>
      )}

      {items.length > 0 && (
        <div className={`carousel ${className}`}>
          <button
            className="carousel__nav left"
            onClick={() => scrollBy("left")}
            aria-label="Trước"
          >
            {prevIcon}
          </button>

          <div className="carousel__viewport" ref={viewPortRef}>
            <div className="carousel__track" ref={trackRef}>
              {items.map((item, i) => (
                <div className="carousel__item" key={i}>
                  {renderItem(item, i)}
                </div>
              ))}
            </div>
          </div>

          <button
            className="carousel__nav right"
            onClick={() => scrollBy("right")}
            aria-label="Sau"
          >
            {nextIcon}
          </button>
        </div>
      )}
    </section>
  );
};

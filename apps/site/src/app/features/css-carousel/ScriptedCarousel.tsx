'use client'

import { useState, type KeyboardEvent } from 'react'
import { carouselSlides } from './slides'

const lastSlide = carouselSlides.length - 1

export function ScriptedCarousel() {
  const [index, setIndex] = useState(0)

  const move = (delta: number) => {
    setIndex((current) => Math.min(lastSlide, Math.max(0, current + delta)))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div
      className="carousel-js"
      role="region"
      aria-label="JavaScript carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="carousel-frame">
        <div className="carousel-track" style={{ transform: `translateX(${index * -100}%)` }}>
          {carouselSlides.map((slide, slideIndex) => (
            <article
              key={slide.kicker}
              className="carousel-slide"
              aria-hidden={slideIndex === index ? undefined : true}
            >
              <span className="carousel-index">{String(slideIndex + 1).padStart(2, '0')}</span>
              <span className="carousel-kicker">{slide.kicker}</span>
              <p>{slide.text}</p>
            </article>
          ))}
        </div>
        <button
          type="button"
          className="carousel-control carousel-control-prev"
          aria-label="Previous slide"
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <button
          type="button"
          className="carousel-control carousel-control-next"
          aria-label="Next slide"
          disabled={index === lastSlide}
          onClick={() => move(1)}
        >
          ›
        </button>
      </div>
      <div className="carousel-dots">
        {carouselSlides.map((slide, slideIndex) => (
          <button
            key={slide.kicker}
            type="button"
            className="carousel-dot"
            aria-label={`Show ${slide.kicker}`}
            aria-current={slideIndex === index ? 'true' : undefined}
            onClick={() => setIndex(slideIndex)}
          >
            {slideIndex + 1}
          </button>
        ))}
      </div>
    </div>
  )
}

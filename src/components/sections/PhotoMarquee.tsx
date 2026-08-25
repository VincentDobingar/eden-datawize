import { stockPhotos } from '@/data/stockPhotos'

export function PhotoMarquee() {
  return (
    <section className="overflow-hidden bg-surface py-8" aria-hidden="true">
      <div className="pause-on-hover flex w-max animate-marquee gap-4">
        {[...stockPhotos, ...stockPhotos].map((photo, i) => (
          <img
            key={`${photo.id}-${i}`}
            src={photo.url}
            alt=""
            loading="lazy"
            className="h-56 w-80 shrink-0 rounded-2xl object-cover shadow-card sm:h-64 sm:w-96"
          />
        ))}
      </div>
    </section>
  )
}

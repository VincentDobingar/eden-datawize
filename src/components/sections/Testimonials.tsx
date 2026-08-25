import { useTranslation } from 'react-i18next'
import { Quote } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { testimonials } from '@/data/testimonials'
import { useLang } from '@/hooks/useLang'

export function Testimonials() {
  const { t } = useTranslation('home')
  const lang = useLang()

  return (
    <section className="bg-white py-20">
      <Container>
        <SectionHeading align="center" title={t('testimonials.title')} className="mx-auto" />
        {testimonials.length === 0 ? (
          <p className="mx-auto mt-10 max-w-md text-center text-sm text-ink-soft">{t('testimonials.empty')}</p>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((item) => (
              <blockquote key={item.id} className="rounded-2xl border border-line bg-surface p-6">
                <Quote className="h-6 w-6 text-turquoise" aria-hidden />
                <p className="mt-4 text-sm leading-relaxed text-ink">{item.quote[lang]}</p>
                <footer className="mt-4 text-sm font-semibold text-navy-950">
                  {item.authorName}
                  <span className="block text-xs font-normal text-ink-soft">{item.authorRole[lang]}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}

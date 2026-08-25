import { ChevronDown } from 'lucide-react'

export interface AccordionItem {
  question: string
  answer: string
}

/** Uses native <details>/<summary> so it is keyboard- and screen-reader-accessible
 * without any client-side JavaScript — works identically before and after hydration. */
export function Accordion({ items }: { items: AccordionItem[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((item, i) => (
        <details key={i} className="group px-5 py-4 open:pb-5 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy-950 marker:content-none">
            <span>{item.question}</span>
            <ChevronDown
              aria-hidden
              className="h-5 w-5 shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}

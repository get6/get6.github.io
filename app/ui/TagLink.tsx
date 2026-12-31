'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

interface Props {
  name: string
  href: string
  isLarge?: boolean
  count?: number
}

export default function TagLink({ name, href, isLarge = false, count }: Props) {
  const pathname = usePathname()
  const router = useRouter()

  return (
    <Link
      href={href}
      data-tag-link={name}
      onClick={(event) => {
        if (event.currentTarget.dataset.active !== 'true') return
        event.preventDefault()
        router.push(pathname, { scroll: false })
      }}
      className={`whitespace-nowrap rounded-full bg-brand-tag px-2.5 py-0.5 text-xs font-medium text-brand-link hover:cursor-pointer hover:bg-brand-tag-hover data-[active=true]:bg-brand-tag data-[active=true]:underline data-[active=true]:underline-offset-4 dark:bg-brand-card dark:text-brand-link dark:hover:bg-brand-tag-hover data-[active=true]:dark:bg-brand-card ${
        isLarge ? 'text-sm' : ''
      }`}
    >
      #{name}
      {count ? (
        <span className="ml-2 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full text-xs font-extralight text-brand-link dark:text-brand-link">
          ({count})
        </span>
      ) : null}
    </Link>
  )
}

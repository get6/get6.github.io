'use client'

import { useSearchParams } from 'next/navigation'

interface Props {
  name: string
  onClick: (e: React.MouseEvent<HTMLSpanElement, MouseEvent>) => void
  isLarge?: boolean
  count?: number
}

export default function Badge({
  name,
  onClick,
  isLarge = false,
  count,
}: Props) {
  const searchParams = useSearchParams()
  const param = searchParams.get('tag')?.toString()

  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium text-brand-link hover:cursor-pointer hover:bg-brand-tag-hover dark:text-brand-link dark:hover:bg-brand-tag-hover ${
        isLarge ? 'text-sm' : ''
      } ${
        name === param
          ? 'bg-brand-tag underline underline-offset-4 dark:bg-brand-card'
          : 'bg-brand-tag dark:bg-brand-card'
      }`}
      onClick={onClick}
    >
      #{name}
      {count && (
        <span className="ml-2 inline-flex h-2.5 w-2.5 items-center justify-center rounded-full text-xs font-extralight text-brand-link dark:text-brand-link">
          ({count})
        </span>
      )}
    </span>
  )
}

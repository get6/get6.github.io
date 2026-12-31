'use client'

import { Tag } from '@/app/lib/definitions'
import { tagFilterHref } from '@/app/lib/tag-path'
import { getClientDictionary } from '@/app/i18n/client-dictionary'
import TagLink from '@/app/ui/TagLink'
import { applyActiveTagLinks } from '@/app/ui/tags/active-tag-links'
import { useEffect, useMemo, useState } from 'react'

interface Props {
  tags: Tag[]
  locale?: string
}

export default function TagList({ tags, locale = 'ko' }: Props) {
  const [showMore, setShowMore] = useState(false)
  const dictionary = getClientDictionary(locale)

  // '+N 더보기'로 나중에 붙는 칩은 필터 effect가 이미 지난 뒤라 선택 상태가 없다.
  useEffect(() => {
    if (!showMore) return
    const tag = new URLSearchParams(window.location.search).get('tag')
    applyActiveTagLinks(tag)
  }, [showMore])

  const { mainTags, moreTags } = useMemo(() => {
    const main = tags.filter((tag) => tag.count > 1)
    const more = tags.filter((tag) => tag.count === 1)
    return { mainTags: main, moreTags: more }
  }, [tags])

  return (
    <div className="flex flex-wrap gap-2 border border-black bg-white px-4 py-6 dark:border-white dark:bg-brand-card">
      {mainTags.map((tag) => (
        <TagLink
          key={tag.name}
          name={tag.name}
          count={tag.count}
          href={tagFilterHref(tag.name, locale)}
          isLarge
        />
      ))}
      {moreTags.length > 0 && (
        <>
          {showMore &&
            moreTags.map((tag) => (
              <TagLink
                key={`more-${tag.name}`}
                name={tag.name}
                count={tag.count}
                href={tagFilterHref(tag.name, locale)}
                isLarge
              />
            ))}
          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            className="rounded-full bg-brand-tag px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-brand-link hover:cursor-pointer hover:bg-brand-tag-hover lg:hidden dark:bg-brand-card dark:text-brand-link dark:hover:bg-brand-tag-hover"
          >
            {showMore
              ? dictionary.common.collapse
              : `+${moreTags.length}${dictionary.common.showMore}`}
          </button>
          <span className="hidden lg:contents">
            {moreTags.map((tag) => (
              <TagLink
                key={`lg-${tag.name}`}
                name={tag.name}
                count={tag.count}
                href={tagFilterHref(tag.name, locale)}
                isLarge
              />
            ))}
          </span>
        </>
      )}
    </div>
  )
}

'use client'

import { AdsInTable } from '@/app/ads/AdsInTable'
import { Ad, ad_per_content } from '@/app/lib/definitions'
import { localePath } from '@/app/i18n/config'
import {
  getLocaleFromPathname,
  getClientDictionary,
} from '@/app/i18n/client-dictionary'
import FormattedDate from '@/app/ui/FormattedDate'
import Table, { TableBody, TableHead } from '@/app/ui/Table'
import { LinkIcon } from '@heroicons/react/24/solid'
import { Book } from 'contentlayer/generated'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useMemo } from 'react'

interface Props {
  books: Book[]
  isFinished?: boolean
}

type BookOrAd = Book | Ad

const insertAdsIntoBooks = (books: Book[], interval: number): BookOrAd[] => {
  const result: BookOrAd[] = []
  for (let i = 0; i < books.length; i++) {
    if (i > 0 && i % interval === 0) {
      result.push({ type: 'Ad' })
    }
    result.push(books[i])
  }
  return result
}

export default function BookTable({ books, isFinished = false }: Props) {
  const { push } = useRouter()
  const pathname = usePathname()
  const locale = getLocaleFromPathname(pathname)
  const dictionary = getClientDictionary(locale)

  const heads = [
    dictionary.books.tableTitle,
    dictionary.books.tableAuthor,
    dictionary.books.tablePublished,
    dictionary.books.tableCategory,
    dictionary.books.tableUrl,
  ]

  const booksWithAds = useMemo(
    () => insertAdsIntoBooks(books, ad_per_content),
    [books],
  )

  return (
    <Table>
      <TableHead>
        <tr>
          {heads.map((head) => (
            <th key={head} scope="col" className="px-6 py-3">
              {head}
            </th>
          ))}
        </tr>
      </TableHead>
      <TableBody>
        {booksWithAds.map((book, index) => {
          if ('type' in book && book.type === 'Ad') {
            return (
              <tr
                key={`ad-${index}`}
                className={`max-h-14 border-b bg-white dark:border-gray-700 dark:bg-brand-card`}
              >
                <td
                  scope="row"
                  colSpan={heads.length}
                  className="max-w-0 overflow-hidden p-0"
                >
                  <AdsInTable adKey={`book-ad-${index}`} />
                </td>
              </tr>
            )
          } else {
            const bookUrl = localePath(
              `/books/${encodeURIComponent(book.slug)}`,
              locale,
            )
            return (
              <tr
                key={book.slug}
                onClick={isFinished ? () => push(bookUrl) : undefined}
                className={`max-h-14 border-b bg-white dark:border-gray-700 dark:bg-brand-card ${
                  isFinished &&
                  'hover:cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600'
                }`}
              >
                <th scope="row" className="flex items-center gap-2 px-6 py-4">
                  <div className="relative h-6 w-4">
                    <Image
                      className="object-cover object-top"
                      src={isFinished ? book.cover_image : book.cover_url}
                      alt={book.title}
                      fill
                      sizes="(min-width: 1024px) 24px, (max-width: 1024px) 100vw"
                    />
                  </div>
                  {isFinished ? (
                    <Link
                      href={bookUrl}
                      className="max-w-xs truncate font-medium text-gray-900 hover:text-brand-link dark:text-white dark:hover:text-brand-link"
                    >
                      {book.title}
                    </Link>
                  ) : (
                    <span className="max-w-xs truncate font-medium text-gray-900 dark:text-white">
                      {book.title}
                    </span>
                  )}
                </th>
                <td className="truncate px-6 py-4">
                  {book.author.split(', ').length > 1
                    ? `${book.author.split(', ')[0]}...`
                    : book.author}
                </td>
                <td className="truncate px-6 py-4">
                  <FormattedDate date={book.publish_date} />
                </td>
                <td className="max-w-[120px] truncate px-6 py-4">
                  {book.tag.split(' ')[2]}
                </td>
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  <a
                    href={book.book_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block"
                    aria-label={`${book.title} ${dictionary.books.openExternalLink}`}
                  >
                    <LinkIcon className="h-5 w-5 hover:cursor-pointer hover:text-brand-link" />
                  </a>
                </td>
              </tr>
            )
          }
        })}
      </TableBody>
    </Table>
  )
}

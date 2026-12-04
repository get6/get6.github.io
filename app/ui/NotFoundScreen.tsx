'use client'

import {
  getLocaleFromPathname,
  getClientDictionary,
} from '@/app/i18n/client-dictionary'
import { localePath } from '@/app/i18n/config'
import { usePathname, useRouter } from 'next/navigation'

export default function NotFoundScreen() {
  const router = useRouter()
  const pathname = usePathname()
  const locale = getLocaleFromPathname(pathname)
  const dictionary = getClientDictionary(locale)

  const handleGoHome = () => {
    router.replace(localePath('/', locale))
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white dark:bg-brand-card">
      <div className="text-center">
        <h1 className="mb-4 text-6xl font-bold text-gray-900 dark:text-white">
          {dictionary.error.notFoundTitle}
        </h1>
        <h2 className="mb-4 text-2xl font-semibold text-gray-700 dark:text-gray-300">
          {dictionary.error.notFoundMessage}
        </h2>
        <p className="mb-8 text-gray-600 dark:text-gray-400">
          {dictionary.error.notFoundDescription}
        </p>
        <button
          onClick={handleGoHome}
          className="inline-block rounded-lg bg-brand-strong px-6 py-3 text-white transition-colors hover:bg-brand-strong focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none dark:bg-brand-strong dark:hover:bg-brand-strong"
        >
          {dictionary.error.goHome}
        </button>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { metadataFor } from '@/content/metadata'

/**
 * Keeps the tab title and share tags in step while moving between pages. The
 * browser's own Share button reads them from the open page. The build writes
 * the first page's tags into its HTML: see src/content/metadata.ts.
 */
export default function PageMetadata() {
  const path = useLocation().pathname.replace(/(.)\/$/, '$1')

  useEffect(() => {
    const { title, tags } = metadataFor(path)
    document.title = title
    document.head.querySelectorAll('[data-page]').forEach((element) => element.remove())
    document.head.append(
      ...tags.map(({ name, attributes }) => {
        const element = document.createElement(name)
        element.setAttribute('data-page', '')
        Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value))
        return element
      }),
    )
  }, [path])

  return null
}

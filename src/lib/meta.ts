import { useEffect } from 'react'

type PageMeta = {
  title: string
  description: string
}

function setMeta(selector: string, attribute: 'content', value: string) {
  const element = document.head.querySelector<HTMLMetaElement>(selector)

  if (element) {
    element.setAttribute(attribute, value)
  }
}

export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    document.title = title
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[name="twitter:title"]', 'content', title)
    setMeta('meta[name="twitter:description"]', 'content', description)
  }, [description, title])
}

import { useEffect } from 'react'

// Troca o título da aba e volta ao topo ao abrir a página.
export default function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title
    document.title = title
    if (!window.location.hash) window.scrollTo(0, 0)
    return () => {
      document.title = previous
    }
  }, [title])
}

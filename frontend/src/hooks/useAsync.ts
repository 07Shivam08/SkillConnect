import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react'
import { getErrorMessage } from '../api/client'

interface AsyncState<T> {
  data: T | undefined
  error: string | null
  loading: boolean
  /** Run the request again (e.g. after a change or from a "Try again" button). */
  reload: () => void
  /** Update the data locally without refetching. */
  setData: (updater: T | ((previous: T | undefined) => T)) => void
}

/**
 * Loads data when the component mounts (and again when `deps` change), tracking loading and error state.
 * Responses that arrive after a newer request has started are ignored.
 */
export function useAsync<T>(load: () => Promise<T>, deps: DependencyList = []): AsyncState<T> {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)
  const latest = useRef(0)

  const run = useCallback(load, deps)

  useEffect(() => {
    const id = ++latest.current
    setLoading(true)
    setError(null)
    run()
      .then((result) => {
        if (id === latest.current) setData(result)
      })
      .catch((e: unknown) => {
        if (id === latest.current) setError(getErrorMessage(e))
      })
      .finally(() => {
        if (id === latest.current) setLoading(false)
      })
  }, [run, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data, error, loading, reload, setData: setData as AsyncState<T>['setData'] }
}

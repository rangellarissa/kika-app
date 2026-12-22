import { useEffect, useState } from 'react'

// The public pages read the API directly, without a login.
const PUBLIC_API = 'https://kika-api.vercel.app'

type ApiData<T> = {
    // null until the answer arrives, and also when it failed.
    data: T | null
    failed: boolean
    // The API has no such item (status 404). It also counts as failed.
    notFound: boolean
}

const isList = (body: unknown) => Array.isArray(body)
const isRecord = (body: unknown) => typeof body === 'object' && body !== null && !Array.isArray(body)

// Reads one public address, or nothing while the path is null. It counts as failed when the request fails, the API answers
// with an error status (its error body is an object, not the list a page expects), or the
// body is not the expected shape. Callers draw a message instead of breaking.
function useApiData<T>(path: string | null, isExpected: (body: unknown) => boolean): ApiData<T> {
    const [state, setState] = useState<ApiData<T>>({ data: null, failed: false, notFound: false })

    useEffect(() => {
        let active = true
        setState({ data: null, failed: false, notFound: false })
        if (path === null) return

        async function load() {
            try {
                const response = await fetch(`${PUBLIC_API}${path}`)
                if (response.status === 404) {
                    if (active) setState({ data: null, failed: true, notFound: true })
                    return
                }
                if (!response.ok) throw new Error(`${path} answered ${response.status}`)
                const body = await response.json()
                if (!isExpected(body)) throw new Error(`${path} answered something unexpected`)
                if (active) setState({ data: body as T, failed: false, notFound: false })
            } catch (error) {
                console.error(error)
                if (active) setState({ data: null, failed: true, notFound: false })
            }
        }

        load()
        return () => {
            active = false
        }
    }, [path, isExpected])

    return state
}

export const useApiList = <T>(path: string | null) => useApiData<T[]>(path, isList)
export const useApiRecord = <T>(path: string | null) => useApiData<T>(path, isRecord)

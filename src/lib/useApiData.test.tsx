import { renderHook, waitFor } from '@testing-library/react'

import { useApiList, useApiRecord } from './useApiData'
import { apiError, mockFetch, mockFetchOffline } from '../__mocks__/mockFetch'

beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => jest.restoreAllMocks())

describe('useApiList', () => {
    test('starts empty and not failed, then returns the list', async () => {
        const fetchMock = mockFetch([{ id: 1 }])

        const { result } = renderHook(() => useApiList('/api/obra'))

        expect(result.current).toEqual({ data: null, failed: false, notFound: false })
        await waitFor(() => expect(result.current.data).toEqual([{ id: 1 }]))
        expect(result.current.failed).toBe(false)
        expect(fetchMock).toHaveBeenCalledWith('https://kika-api.vercel.app/api/obra')
    })

    test('fails on an error status', async () => {
        mockFetch(apiError, 500)

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current.failed).toBe(true))
        expect(result.current.data).toBeNull()
    })

    test('tells a missing item (404) apart from other failures, without logging it', async () => {
        mockFetch({ message: 'Não encontrado' }, 404)

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current).toEqual({ data: null, failed: true, notFound: true }))
        expect(console.error).not.toHaveBeenCalled()
    })

    test('other errors are not "not found"', async () => {
        mockFetch(apiError, 500)

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current.failed).toBe(true))
        expect(result.current.notFound).toBe(false)
    })

    test('asks for nothing while the path is null', async () => {
        const fetchMock = mockFetch([])

        const { result } = renderHook(() => useApiList(null))

        await new Promise((resolve) => setTimeout(resolve, 10))
        expect(fetchMock).not.toHaveBeenCalled()
        expect(result.current).toEqual({ data: null, failed: false, notFound: false })
    })

    test('fails when the answer is not a list, even with a success status', async () => {
        mockFetch({ id: 1 })

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current.failed).toBe(true))
    })

    test('fails when the API cannot be reached, and logs why', async () => {
        mockFetchOffline()

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current.failed).toBe(true))
        expect(console.error).toHaveBeenCalled()
    })

    test('fails when the answer is not JSON', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => { throw new SyntaxError('Unexpected token <') } }) as jest.Mock

        const { result } = renderHook(() => useApiList('/api/obra'))

        await waitFor(() => expect(result.current.failed).toBe(true))
    })

    test('reads again when the address changes', async () => {
        const fetchMock = mockFetch([])
        const { rerender } = renderHook(({ path }) => useApiList(path), { initialProps: { path: '/api/a' } })
        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

        rerender({ path: '/api/b' })

        await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
        expect(fetchMock).toHaveBeenLastCalledWith('https://kika-api.vercel.app/api/b')
    })

    test('ignores an answer that arrives after the page is gone', async () => {
        let answer: (value: unknown) => void = () => {}
        global.fetch = jest.fn().mockReturnValue(new Promise((resolve) => { answer = resolve })) as jest.Mock
        const { result, unmount } = renderHook(() => useApiList('/api/obra'))

        unmount()
        answer({ ok: true, status: 200, json: async () => [{ id: 1 }] })
        await new Promise((resolve) => setTimeout(resolve, 10))

        expect(result.current).toEqual({ data: null, failed: false, notFound: false })
    })
})

describe('useApiRecord', () => {
    test('returns an object', async () => {
        mockFetch({ id: 1, name: 'Kika' })

        const { result } = renderHook(() => useApiRecord('/api/artista/1'))

        await waitFor(() => expect(result.current.data).toEqual({ id: 1, name: 'Kika' }))
    })

    test.each([[[]], [null], ['texto']])('fails when the answer is %j', async (body) => {
        mockFetch(body)

        const { result } = renderHook(() => useApiRecord('/api/artista/1'))

        await waitFor(() => expect(result.current.failed).toBe(true))
    })
})

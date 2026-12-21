// Fakes the browser fetch for the public pages: every call gets the same JSON body.
export function mockFetch(body: unknown) {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body })
    global.fetch = fetchMock as unknown as typeof fetch
    return fetchMock
}

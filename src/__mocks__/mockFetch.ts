// Fakes the browser fetch for the public pages: every call gets the same JSON body.
export function mockFetch(body: unknown, status = 200) {
    const fetchMock = jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body })
    global.fetch = fetchMock as unknown as typeof fetch
    return fetchMock
}

// The browser could not reach the API at all.
export function mockFetchOffline() {
    const fetchMock = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    global.fetch = fetchMock as unknown as typeof fetch
    return fetchMock
}

// What the API answers when it fails: an error status and an object with a message.
export const apiError = { message: 'Erro interno. Tente novamente.' }

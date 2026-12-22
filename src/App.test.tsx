import { render, screen } from '@testing-library/react'

import App from './App'
import { adminTabs } from './admin/AdminLayout'
import { useAuth } from './admin/AuthContext'

jest.mock('./admin/AuthContext', () => ({
    AuthProvider: ({ children }: { children: unknown }) => children,
    useAuth: jest.fn(),
}))

// Every page is replaced by its name, so these tests are only about which page each address opens.
jest.mock('./pages/Home/Home', () => require('./__mocks__/stubPage').stubPage('home page'))
jest.mock('./pages/Shows/Shows', () => require('./__mocks__/stubPage').stubPage('shows page'))
jest.mock('./pages/Shows/ShowDetails/ShowDetails', () => require('./__mocks__/stubPage').stubPage('show details page'))
jest.mock('./pages/Works/Works', () => require('./__mocks__/stubPage').stubPage('works page'))
jest.mock('./pages/About/About', () => require('./__mocks__/stubPage').stubPage('about page'))
jest.mock('./pages/Residencies/Residencies', () => require('./__mocks__/stubPage').stubPage('residencies page'))
jest.mock('./pages/Research/Research', () => require('./__mocks__/stubPage').stubPage('research page'))
jest.mock('./pages/Projects/projects', () => require('./__mocks__/stubPage').stubPage('projects page'))
jest.mock('./pages/News/News', () => require('./__mocks__/stubPage').stubPage('news page'))
jest.mock('./pages/News/NewsDetails/NewsDetails', () => require('./__mocks__/stubPage').stubPage('news details page'))
jest.mock('./pages/Message/Message', () => require('./__mocks__/stubPage').stubPage('message page'))
jest.mock('./pages/Login/Login', () => require('./__mocks__/stubPage').stubPage('login page'))
jest.mock('./admin/pages/Inicio/Inicio', () => require('./__mocks__/stubPage').stubPage('inicio admin page'))
jest.mock('./admin/pages/Exposicoes/Exposicoes', () => require('./__mocks__/stubPage').stubPage('exposicoes admin page'))
jest.mock('./admin/pages/Obras/Obras', () => require('./__mocks__/stubPage').stubPage('trabalhos admin page'))
jest.mock('./admin/pages/Sobre/Sobre', () => require('./__mocks__/stubPage').stubPage('sobre admin page'))
jest.mock('./admin/pages/Novidades/Novidades', () => require('./__mocks__/stubPage').stubPage('novidades admin page'))
jest.mock('./admin/pages/Residencias/Residencias', () => require('./__mocks__/stubPage').stubPage('residencias admin page'))
jest.mock('./admin/pages/Pesquisa/Pesquisa', () => require('./__mocks__/stubPage').stubPage('pesquisa admin page'))
jest.mock('./admin/pages/Projetos/Projetos', () => require('./__mocks__/stubPage').stubPage('projetos admin page'))

// The app creates its own browser router, so the address is set before rendering.
const openAt = (path: string) => {
    window.history.pushState({}, '', path)
    return render(<App />)
}
const signedIn = (status: string) => (useAuth as jest.Mock).mockReturnValue({ status, signOut: jest.fn() })

beforeEach(() => {
    jest.resetAllMocks()
    signedIn('signedOut')
})
afterEach(() => window.history.pushState({}, '', '/'))

describe('public pages', () => {
    test.each([
        ['/', 'home page'],
        ['/shows', 'shows page'],
        ['/shows/gira', 'show details page {"slug":"gira"}'],
        ['/works', 'works page'],
        ['/about', 'about page'],
        ['/residencies', 'residencies page'],
        ['/research', 'research page'],
        ['/special-projects', 'projects page'],
        ['/news', 'news page'],
        ['/news/nordeste-expandido', 'news details page {"slug":"nordeste-expandido"}'],
        ['/message', 'message page'],
        ['/login', 'login page'],
    ])('%s opens the right page', (path, page) => {
        openAt(path)

        expect(screen.getByText(page)).toBeInTheDocument()
    })

    test('they need no login', () => {
        signedIn('signedOut')

        openAt('/works')

        expect(screen.getByText('works page')).toBeInTheDocument()
    })

    // Current behaviour, a gap: there is no page for an unknown address, the visitor gets a blank page.
    test('an unknown address shows a blank page', () => {
        const { container } = openAt('/nada-aqui')

        expect(container.querySelector('.App')).toBeEmptyDOMElement()
    })
})

describe('admin', () => {
    test.each(['signedOut', 'forbidden'])('sends someone who is %s to the login page', (status) => {
        signedIn(status)

        openAt('/admin/exposicoes')

        expect(screen.getByText('login page')).toBeInTheDocument()
        expect(screen.queryByText('exposicoes admin page')).not.toBeInTheDocument()
        expect(window.location.pathname).toBe('/login')
    })

    test('waits while the session is being checked', () => {
        signedIn('loading')

        openAt('/admin/inicio')

        expect(screen.getByText('Carregando...')).toBeInTheDocument()
        expect(screen.queryByText('login page')).not.toBeInTheDocument()
    })

    test('/admin goes to the first tab', () => {
        signedIn('admin')

        openAt('/admin')

        expect(screen.getByText('inicio admin page')).toBeInTheDocument()
        expect(window.location.pathname).toBe('/admin/inicio')
    })

    test('an admin sees the layout around the page', () => {
        signedIn('admin')

        openAt('/admin/sobre')

        expect(screen.getByRole('heading', { name: 'Gestão de Conteúdo' })).toBeInTheDocument()
        expect(screen.getByText('sobre admin page')).toBeInTheDocument()
    })

    // Every tab has a real page. If one is missing the placeholder would show "Em construção.".
    test.each(adminTabs)('the $label tab opens its own page', ({ path }) => {
        signedIn('admin')

        openAt(`/admin/${path}`)

        expect(screen.getByText(`${path} admin page`)).toBeInTheDocument()
        expect(screen.queryByText('Em construção.')).not.toBeInTheDocument()
    })

    // Current behaviour, a gap: an admin address that is not a tab shows a blank page, without the layout.
    test('an unknown admin address shows a blank page', () => {
        signedIn('admin')

        const { container } = openAt('/admin/nada')

        expect(container.querySelector('.App')).toBeEmptyDOMElement()
    })

    test('the tabs are in the layout, in order', () => {
        signedIn('admin')

        openAt('/admin/inicio')

        const tabs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
        expect(tabs).toEqual(adminTabs.map((tab) => `/admin/${tab.path}`))
    })
})

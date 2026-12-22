import { useParams } from 'react-router-dom'

// Stands in for a whole page when only the routing is under test: it shows its name and the
// address parameters it received, such as {"slug":"gira"}.
export const stubPage = (name: string) => ({
    __esModule: true,
    default: () => {
        const params = useParams()
        return <p>{`${name} ${Object.keys(params).length ? JSON.stringify(params) : ''}`.trim()}</p>
    },
})

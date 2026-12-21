import { Component, ReactNode } from 'react'

// Stands in for what the visitor would see if a page throws while rendering.
export const CRASHED = 'a página quebrou'

export class CrashCatcher extends Component<{ children: ReactNode }, { crashed: boolean }> {
    state = { crashed: false }

    static getDerivedStateFromError() {
        return { crashed: true }
    }

    render() {
        return this.state.crashed ? <p>{CRASHED}</p> : this.props.children
    }
}

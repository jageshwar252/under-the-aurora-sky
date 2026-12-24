import { Component } from 'react'
import { Link } from 'react-router-dom'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#070812] p-6 text-center text-white">
          <div className="max-w-md rounded-2xl border border-rose-300/30 bg-white/5 p-8 backdrop-blur-lg">
            <p className="font-display text-4xl text-christmas-gold">Oh no, a snowflake slipped</p>
            <p className="mt-3 text-sm text-white/75">{this.state.message}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="festive-glass rounded-full px-5 py-2 text-sm font-semibold text-white transition hover:scale-105"
              >
                Try again
              </button>
              <Link
                to="/"
                className="rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Back to Tree
              </Link>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Catches any unexpected error while drawing the page and shows a friendly
// message instead of a blank screen. (React needs a class for this.)
import { Component, type ReactNode } from 'react';
import { Problem, problemFor } from './Problem';

type State = { error: unknown };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    return this.state.error ? <Problem kind={problemFor(this.state.error)} /> : this.props.children;
  }
}

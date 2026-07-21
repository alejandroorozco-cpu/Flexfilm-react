import { Component } from 'react';
// Aísla fallos: si un módulo revienta, el resto de la app sigue viva.
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('Error en módulo:', error, info); }
  render() {
    if (this.state.error) {
      return (
        <div className="card-box" style={{ borderLeft: '4px solid var(--danger)' }}>
          <div className="section-title" style={{ color: 'var(--danger)' }}><i className="fas fa-exclamation-triangle me-1"></i>Este módulo tuvo un problema</div>
          <p className="text-muted small mb-2">{String(this.state.error?.message || this.state.error)}</p>
          <button className="btn btn-sm btn-outline-danger" onClick={() => this.setState({ error: null })}><i className="fas fa-rotate me-1"></i>Reintentar</button>
        </div>
      );
    }
    return this.props.children;
  }
}
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('MALENA AI ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#03091B] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-blue-400/20 bg-[#071436] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/fashart_business_logo.jpg"
                alt="Logo FASHART BUSINESS"
                className="w-10 h-10 rounded-xl bg-white p-0.5 object-contain shrink-0 border border-amber-300/60"
              />
              <p className="font-fashart text-3xl text-white">Fashart Business</p>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              L’application a rencontré une interruption temporaire lors de la synchronisation.
            </p>
            <p className="text-xs font-mono-tabular text-sky-200 break-words bg-[#03091B] p-3 rounded-lg border border-blue-400/15">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
            >
              Recharger Passale
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

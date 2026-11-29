import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'অপ্রত্যাশিত ত্রুটি ঘটেছে।'
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('DUPMP ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          const pathInfo = parsed.path ? ` [${parsed.path}]` : '';
          const userEmail = parsed.authInfo?.email ? ` (${parsed.authInfo.email})` : ' (লগইন করা নেই)';
          friendly = `ডাটাবেজ অপারেশন (${parsed.operationType || 'read/write'})${pathInfo}${userEmail}: ${parsed.error}`;
        }
      } catch {
        // Plain text error
      }

      return (
        <div className="min-h-screen bg-slate-100 dark:bg-[#070d1b] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 p-6 shadow-xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              সিস্টেমে সাময়িক ত্রুটি হয়েছে
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>পুনরায় লোড করুন</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

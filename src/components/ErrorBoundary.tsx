import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8FAF8] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#DDE3DE] rounded-xl p-8 text-center">
            <h2 className="text-xl font-bold text-[#111914] mb-2">
              تعذّر إتمام العملية مؤقتاً
            </h2>
            <p className="text-sm text-[#4B5950] leading-relaxed mb-6">
              حدث خطأ أثناء الاتصال بقاعدة البيانات أو التحقق من الصلاحيات. يمكنك إعادة تحميل الصفحة والمحاولة مجدداً.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0E4B33] text-white text-sm font-medium rounded-lg hover:bg-[#0B3C29] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

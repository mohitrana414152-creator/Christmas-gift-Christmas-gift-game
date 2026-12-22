import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Guard React DOM reconciliation against Google Translate wrapping text nodes in <font> tags.
// Prevents "NotFoundError: Failed to execute 'removeChild' on 'Node'" white-screens after translating.
if (typeof Node === 'function' && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Kept silent in UI; recovery button below resets safely
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#0c1830] p-6 text-center text-white">
          <div className="text-5xl mb-3">🎄</div>
          <h1 className="text-xl font-black text-amber-300 mb-2">Something glitched — let’s reload!</h1>
          <p className="text-sm text-frost/80 mb-5 max-w-xs">
            If translation was active, resetting the view restores everything cleanly.
          </p>
          <button
            type="button"
            onClick={() => {
              document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
              try {
                window.localStorage.removeItem('santa_page_translate_lang_v1');
              } catch {
                // ignore
              }
              window.location.reload();
            }}
            className="rounded-2xl bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 shadow-lg"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

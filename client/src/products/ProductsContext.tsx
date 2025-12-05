import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Review = {
  reviewer: string;
  rating: number;
  comment: string;
};

export type Product = {
  id: string;
  name: string;
  reviews: Review[];
};

type ProductsState = {
  products: Product[];
  loading: boolean;
  error?: string;
};

type SubmitResult =
  | { ok: true }
  | { ok: false; errors?: string[] };

type ProductsContextValue = ProductsState & {
  refresh: () => Promise<void>;
  submitReview: (productId: string, review: Review) => Promise<SubmitResult>;
};

const ProductsContext = createContext<ProductsContextValue | undefined>(undefined);

// Default to local API; override with VITE_API_BASE when needed.
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? 'http://localhost:4000';

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<ProductsState>({ products: [], loading: false });

  const refresh = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: undefined }));
    try {
      const response = await fetch(`${API_BASE}/products`);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data = (await response.json()) as Product[];
      setState({ products: data, loading: false, error: undefined });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load products';
      setState((prev) => ({ ...prev, loading: false, error: message }));
    }
  }, []);

  const submitReview = useCallback(
    async (productId: string, review: Review): Promise<SubmitResult> => {
      try {
        const response = await fetch(`${API_BASE}/products/${productId}/reviews`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(review),
        });

        if (!response.ok) {
          const errorPayload = await response.json().catch(() => undefined);
          const errors =
            (errorPayload?.errors as string[] | undefined) ??
            (errorPayload?.error ? [errorPayload.error] : undefined);
          return { ok: false, errors };
        }

        const payload = (await response.json()) as { product: Product };
        setState((prev) => ({
          ...prev,
          products: prev.products.map((p) => (p.id === productId ? payload.product : p)),
        }));
        return { ok: true };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Request failed';
        return { ok: false, errors: [message] };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      ...state,
      refresh,
      submitReview,
    }),
    [state, refresh, submitReview],
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
};

export const useProducts = () => {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used within ProductsProvider');
  }
  return ctx;
};

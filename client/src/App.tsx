import { useEffect } from 'react';
import { useProducts } from './products/ProductsContext';
import ProductCard from './products/ProductCard';

const App = () => {
  const { products, loading, error, refresh } = useProducts();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Product Reviews</p>
          <h1>Share what you think.</h1>
          <p className="lede">
            Explore the lineup below, read what others say, and add your own take. Ratings update live for everyone.
          </p>
        </div>
        <div className="hero-tag">
          <span className="pill">Live API</span>
          <p>Express + React + Context</p>
        </div>
      </header>

      {loading && <p className="status">Loading products…</p>}
      {error && <p className="status error">Unable to load products: {error}</p>}

      <section className="grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </div>
  );
};

export default App;

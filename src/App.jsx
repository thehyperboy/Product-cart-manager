import { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';

const emptyProduct = { name: '', image: '', price: '', info: '', featured: false };

function createProductId() {
  return crypto.getRandomValues(new Uint32Array(4)).join('-');
}

function loadProducts() {
  const stored = localStorage.getItem('products');
  if (!stored) return [];

  // Migrate old cards once. The existing save effect persists their IDs.
  const seen = new Set();
  return JSON.parse(stored).map((product) => {
    let id = product.id;
    if (id == null || id === '' || seen.has(String(id))) {
      id = createProductId();
    }
    seen.add(String(id));
    return { featured: false, ...product, id };
  });
}

function App({ onBack }) {
  const [products, setProducts] = useState(loadProducts);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyProduct);
  const editing = formData.id != null;
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  const resetForm = () => {
    setFormData(emptyProduct);
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return; // Basic validation
    if (editing) {
      setProducts((prev) => prev.map((p) => (p.id === formData.id ? formData : p)));
    } else {
      const product = { ...formData, id: createProductId() };
      setProducts((prev) => [...prev, product]);
    }
    resetForm();
  };

  // Toggle featured status for a product
  const handleToggleFeatured = (id) => {
    setProducts((prev) => prev.map((p) =>
      p.id === id ? { ...p, featured: !p.featured } : p
    ));
  };

  const handleDeleteProduct = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleEditProduct = (product) => {
    setFormData(product);
    setShowForm(true);
  };

  return (
    <div className="body">
      {onBack && (
        <div style={{ position: 'absolute', left: 16, top: 16 }}>
          <button className="btn" onClick={onBack} style={{ padding: '0.4rem 0.6rem' }}>Home</button>
        </div>
      )}
      <h1 className="heading" style={{fontSize: '3rem', fontWeight: 900, letterSpacing: '1.5px', color: '#111', marginBottom: '0.5rem'}}>
        Product Cart Manager
      </h1>
      <p className="sub-heading" style={{fontSize: '1.5rem', color: '#444', marginBottom: '2.5rem'}}>
        Create and manage beautiful product cards
      </p>

      {/* Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          style={{ padding: '0.5rem 1rem', fontSize: '1rem', width: '300px', borderRadius: '6px', border: '1px solid #ccc' }}
        />
      </div>

      {/* Featured Products Section */}
      {products.filter(p => p.featured).length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem', color: '#222', marginBottom: '1rem' }}>Featured Products</h2>
          <div className="product-list" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {products.filter(p => p.featured).slice(0, 3).map((product) => (
              <div className="product-card" key={product.id} style={{ border: '2px solid #ffd700', boxShadow: '0 0 10px #ffe066' }}>
                <div className="card-image-container">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="card-image" />
                  ) : (
                    <div className="image-placeholder" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', width: '100px' }}>
                      <span style={{ color: '#888' }}>No Image</span>
                    </div>
                  )}
                </div>
                <h3>{product.name}</h3>
                <p className="product-price">${product.price}</p>
                <p className="product-info">{product.info}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product List with Search and Featured Toggle */}
      <div className="product-list">
        {filteredProducts.length === 0 ? (
          <p style={{ textAlign: 'center', marginTop: '2rem' }}>No products found.</p>
        ) : (
          filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="card-image-container">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="card-image"
                    onError={e => {
                      e.target.style.display = 'none';
                      const placeholder = e.target.nextElementSibling;
                      if (placeholder) placeholder.style.display = 'flex';
                    }}
                  />
                )}
                <div
                  className={`image-placeholder ${!product.image ? 'visible' : ''}`}
                  style={{ display: product.image ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', height: '100px', width: '100px' }}
                >
                  <span style={{ color: '#888' }}>No Image</span>
                </div>
              </div>
              <h3>{product.name}</h3>
              <p className="product-price">${product.price}</p>
              <p className="product-info">{product.info}</p>
              <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}}>
                <button className="btn edit" onClick={() => handleEditProduct(product)} style={{marginRight: '0.5rem'}}>
                  Edit
                </button>
                <button className="btn delete" onClick={() => handleDeleteProduct(product.id)}>
                  <X size={16} /> Delete
                </button>
                <button className="btn" style={{marginLeft: '0.5rem', background: product.featured ? '#ffd700' : '#eee', color: '#222'}} onClick={() => handleToggleFeatured(product.id)}>
                  {product.featured ? 'Unfeature' : 'Feature'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
        <button className="btn" onClick={() => setShowForm(true)}>
          <Plus size={20} /> Add New Product
        </button>
      </div>

      {showForm && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className="modal-content">
            <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
            <button className="close" onClick={resetForm}>
              <X size={20} />
            </button>

            <form onSubmit={handleFormSubmit}>
              <input
                type="text"
                name="name"
                value={formData.name}
                placeholder="Product Name"
                required
                onChange={handleInputChange}
              />
              <input
                type="text"
                name="image"
                value={formData.image}
                placeholder="Image URL"
                onChange={handleInputChange}
              />
              <input
                type="number"
                name="price"
                value={formData.price}
                placeholder="Price"
                required
                onChange={handleInputChange}
              />
              <textarea
                name="info"
                value={formData.info}
                placeholder="Product Info"
                onChange={handleInputChange}
              />
              <label style={{ display: 'flex', alignItems: 'center', margin: '0.5rem 0' }}>
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  style={{ marginRight: '0.5rem' }}
                />
                Featured Product
              </label>
              <button className="btn" type="submit">
                {editing ? 'Update Product' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

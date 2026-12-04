import PropTypes from 'prop-types';
import { useState } from 'react';
import { apiRequest } from '../../api/client';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const AdminAddProduct = ({ token, onProductAdded }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('women');
  const [newPrice, setNewPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [sizes, setSizes] = useState(['S', 'M', 'L', 'XL']);
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const toggleSize = (size) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);

    try {
      let finalImageUrl = imageUrl.trim();
      if (imageFile) {
        const formData = new FormData();
        formData.append('product', imageFile);
        const uploadRes = await apiRequest('/upload', {
          method: 'POST',
          body: formData,
        });
        finalImageUrl = uploadRes.image_url;
      }

      if (!finalImageUrl) {
        throw new Error('Please upload an image or provide an image URL');
      }

      await apiRequest('/api/products', {
        method: 'POST',
        headers: { 'auth-token': token },
        body: JSON.stringify({
          name,
          description:
            description.trim() ||
            'A lightweight, durable, and stylish piece crafted for everyday wear.',
          category,
          new_price: Number(newPrice),
          old_price: Number(oldPrice),
          stock: Number(stock),
          sizes,
          image: finalImageUrl,
        }),
      });

      setName('');
      setDescription('');
      setNewPrice('');
      setOldPrice('');
      setStock('50');
      setImageFile(null);
      setImageUrl('');
      setFeedback({ type: 'success', message: 'Product added successfully.' });
      if (onProductAdded) await onProductAdded();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-card">
      <h3>Add Product</h3>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-field">
          <label>Product Image</label>
          <label className="admin-upload-box" htmlFor="admin-product-image">
            {imageFile && (
              <img
                className="admin-upload-preview"
                src={URL.createObjectURL(imageFile)}
                alt="Preview"
              />
            )}
            <span>
              {imageFile
                ? imageFile.name
                : 'Click to upload product image (JPG, PNG, WEBP)'}
            </span>
            <input
              id="admin-product-image"
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
          </label>
          <input
            type="text"
            placeholder="Or paste an image URL (e.g. /images/product_1.png)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        <div className="admin-field">
          <label htmlFor="prod-name">Product Name</label>
          <input
            id="prod-name"
            type="text"
            placeholder="Type product title"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="admin-field">
          <label htmlFor="prod-desc">Description</label>
          <textarea
            id="prod-desc"
            rows={3}
            placeholder="Product description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="admin-row">
          <div className="admin-field">
            <label htmlFor="prod-category">Category</label>
            <select
              id="prod-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="women">Women</option>
              <option value="men">Men</option>
              <option value="kid">Kids</option>
            </select>
          </div>

          <div className="admin-field">
            <label htmlFor="prod-old-price">Old Price ($)</label>
            <input
              id="prod-old-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="120"
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prod-new-price">Offer Price ($)</label>
            <input
              id="prod-new-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="85"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="prod-stock">Stock</label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="admin-field">
          <label>Available Sizes</label>
          <div className="admin-sizes">
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                className={`admin-size-chip ${sizes.includes(size) ? 'selected' : ''}`}
                onClick={() => toggleSize(size)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {feedback.message && (
          <div className={`admin-alert ${feedback.type}`}>
            {feedback.message}
          </div>
        )}

        <button
          type="submit"
          className="admin-primary-btn"
          disabled={submitting}
        >
          {submitting ? 'Adding...' : 'ADD PRODUCT'}
        </button>
      </form>
    </div>
  );
};

AdminAddProduct.propTypes = {
  token: PropTypes.string.isRequired,
  onProductAdded: PropTypes.func,
};

export default AdminAddProduct;

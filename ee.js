document.addEventListener('DOMContentLoaded', () => {
  // Select all product cards
  const cards = document.querySelectorAll('.ee-card');

  cards.forEach(card => {
    card.addEventListener('click', async () => {
      const handle = card.dataset.handle;

      try {
        const res = await fetch(`/products/${handle}.js`);
        if (!res.ok) throw new Error('Product not found');

        const product = await res.json();
        openPopup(product);
      } catch (error) {
        console.error('Error fetching product:', error);
        alert('Product data not available.');
      }
    });
  });
});

// Function to create and show popup
function openPopup(product) {
  // Remove existing popup if any
  const existing = document.querySelector('.ee-popup');
  if (existing) existing.remove();

  // Create popup container
  const popup = document.createElement('div');
  popup.classList.add('ee-popup');
  Object.assign(popup.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '9999'
  });

  // Popup content
  popup.innerHTML = `
    <div style="background:#fff; padding:30px; max-width:500px; width:90%; position:relative;">
      <button class="ee-popup-close" style="position:absolute; top:10px; right:10px;">✖</button>
      <h2>${product.title}</h2>
      <p>${product.description}</p>
      <p><strong>Price: </strong>${(product.variants[0].price / 100).toFixed(2)} ${product.variants[0].currency || 'USD'}</p>
      <select class="ee-variant-select">
        ${product.variants.map(v => `<option value="${v.id}">${v.title}</option>`).join('')}
      </select>
      <button class="ee-add-to-cart">Add to Cart</button>
    </div>
  `;

  document.body.appendChild(popup);

  // Close button with null check
  popup.querySelector('.ee-popup-close')?.addEventListener('click', () => popup.remove());

  // Add to cart with null checks
  popup.querySelector('.ee-add-to-cart')?.addEventListener('click', async () => {
    const select = popup.querySelector('.ee-variant-select');
    if (!select) return;

    const variantId = select.value;
    const selectedVariant = product.variants.find(v => v.id == variantId);
    if (!selectedVariant) return;

    await addToCart(selectedVariant.id, selectedVariant.options[0], selectedVariant.options[1]);
    alert('Product added to cart!');
    popup.remove();
  });
}

// Add to cart logic with optional conditional product
async function addToCart(variantId, color = '', size = '') {
  try {
    await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity: 1 })
    });

    // Conditional add (example: Black Medium Jacket)
    if (color === 'Black' && size === 'Medium') {
      const jacketRes = await fetch('/products/soft-winter-jacket.js');
      const jacket = await jacketRes.json();

      await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: jacket.variants[0].id, quantity: 1 })
      });
    }
  } catch (error) {
    console.error('Add to cart error:', error);
    alert('Could not add product to cart.');
  }
}

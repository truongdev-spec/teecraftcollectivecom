// Cart Management System
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
}

// Update cart badge
function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'inline' : 'none';
    }
}

// Add product to cart
function addToCart(productId, productName, price, salePrice, image, variant, quantity = 1) {
    const existingItem = cart.find(item => 
        item.id === productId && item.variant === variant
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: price,
            salePrice: salePrice,
            image: image,
            variant: variant,
            quantity: quantity
        });
    }

    saveCart();
    showNotification('Product added to cart!');
}

// Remove product from cart
function removeFromCart(productId, variant) {
    cart = cart.filter(item => !(item.id === productId && item.variant === variant));
    saveCart();
    renderCart();
    showNotification('Product removed from cart');
}

// Update quantity
function updateQuantity(productId, variant, newQuantity) {
    const item = cart.find(item => item.id === productId && item.variant === variant);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId, variant);
        } else {
            item.quantity = newQuantity;
            saveCart();
            renderCart();
        }
    }
}

// Calculate total
function calculateTotal() {
    return cart.reduce((total, item) => {
        const price = item.salePrice || item.price;
        return total + (price * item.quantity);
    }, 0);
}

// Render cart
function renderCart() {
    const cartContainer = document.getElementById('cart-container');
    const cartTotal = document.getElementById('cart-total');
    const emptyCart = document.getElementById('empty-cart');

    if (!cartContainer) return;

    if (cart.length === 0) {
        if (emptyCart) emptyCart.style.display = 'block';
        if (cartContainer) cartContainer.innerHTML = '';
        if (cartTotal) cartTotal.textContent = '$0.00';
        return;
    }

    if (emptyCart) emptyCart.style.display = 'none';

    let html = '';
    cart.forEach(item => {
        const price = item.salePrice || item.price;
        html += `
            <div class="cart-item row align-items-center">
                <div class="col-md-2">
                    <img src="${item.image}" alt="${item.name}" class="img-fluid rounded">
                </div>
                <div class="col-md-4">
                    <h5>${item.name}</h5>
                    <p class="text-muted mb-1">Variant: ${item.variant}</p>
                    <p class="price">$${price.toFixed(2)}</p>
                </div>
                <div class="col-md-3">
                    <div class="quantity-control">
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity('${item.id}', '${item.variant}', ${item.quantity - 1})">-</button>
                        <input type="number" class="form-control cart-quantity d-inline-block mx-2" 
                               value="${item.quantity}" min="1" 
                               onchange="updateQuantity('${item.id}', '${item.variant}', parseInt(this.value))">
                        <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity('${item.id}', '${item.variant}', ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div class="col-md-2">
                    <p class="font-weight-bold">$${(price * item.quantity).toFixed(2)}</p>
                </div>
                <div class="col-md-1">
                    <button class="btn btn-sm btn-danger" onclick="removeFromCart('${item.id}', '${item.variant}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });

    cartContainer.innerHTML = html;
    if (cartTotal) cartTotal.textContent = '$' + calculateTotal().toFixed(2);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'alert alert-success position-fixed';
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 250px;';
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Clear cart
function clearCart() {
    cart = [];
    saveCart();
    renderCart();
    showNotification('Cart cleared');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartBadge();
    if (document.getElementById('cart-container')) {
        renderCart();
    }
});

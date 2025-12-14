const BTW_PERCENTAGE = 0.21;

/* 1. SHOP ITEMS IN ARRAY VAN OBJECTEN */
const PRODUCT_DATA = [
    { id: "ME02-BB", name: "Mega Evolution—Phantasmal Flames (Booster Box)", shortName: "Phantasmal Flames (BB)", price: 199.99, img: "assets/image_536c97.png", link: "phantasmal-flames-bb.html" },
    { id: "ME02-SP", name: "Mega Evolution—Phantasmal Flames (Single Pack)", shortName: "Phantasmal Flames (SP)", price: 4.99, img: "assets/image_536c7d.png", link: "phantasmal-flames-sp.html" },
    { id: "ME01-BB", name: "Mega Evolution (Booster Box)", shortName: "Mega Evolution (BB)", price: 219.99, img: "assets/image_53694f.png", link: "mega-evolution-bb.html" },
    { id: "ME01-SP", name: "Mega Evolution (Single Pack)", shortName: "Mega Evolution (SP)", price: 5.99, img: "assets/image_536936.png", link: "mega-evolution-sp.html" },
    { id: "SV09-BB", name: "Scarlet & Violet—Black Bolt & White Flare (Booster Box)", shortName: "Black Bolt & White Flare (BB)", price: 189.99, img: "assets/image_5368f2.png", link: "black-bolt-bb.html" },
    { id: "SV09-SP", name: "Scarlet & Violet—Black Bolt & White Flare (Single Pack)", shortName: "Black Bolt & White Flare (SP)", price: 3.99, img: "assets/image_536895.png", link: "black-bolt-sp.html" }
];

const formatPrice = (price) => {
    const n = Number(price);
    const value = Number.isFinite(n) ? n : 0;
    return `€ ${value.toFixed(2).replace('.', ',')}`;
};

const loadData = (key) => {
    try {
        const data = localStorage.getItem(key);
        if (!data) return [];
        const parsed = JSON.parse(data);
        // Zorg dat we altijd een array teruggeven. Als er per ongeluk
        // een object is opgeslagen (één item), wrappen we het in een array.
        if (Array.isArray(parsed)) return parsed;
        if (parsed && typeof parsed === 'object') return [parsed];
        return [];
    } catch (e) {
        return [];
    }
};
const saveData = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) { console.error("Error saving data:", e); }
};

let cartItems = loadData('cart');
let wishlistItems = loadData('wishlist');

// =======================================================
// DYNAMISCHE HTML GENERATIE
// =======================================================

const generateProductHTML = (product, isFeatured = false) => {
    const articleClass = isFeatured ? 'product-article featured-item' : 'product-item';
    const linkPath = product.link || `#`;

    // Gebruik product.shortName voor de korte naam op de kaartjes
    const displayName = isFeatured ? product.shortName : product.name;

    // Controleer of het item al in de wishlist zit
    const isWishlistActive = wishlistItems.some(item => item.id === product.id);

    return `
        <article class="${articleClass}" data-id="${product.id}">
            <div class="product-image" style="background-image: url('${product.img}');">
                <span role="button" tabindex="0" class="wishlist-toggle ${isWishlistActive ? 'active' : ''}" data-id="${product.id}" aria-pressed="${isWishlistActive ? 'true' : 'false'}" aria-label="Wishlist voor ${product.shortName || product.name}">❤</span>
            </div>
            <div class="product-details">
                <h3>${displayName}</h3>
                <p>${formatPrice(product.price)}</p>
                <a href="${linkPath}" class="btn-detail" aria-label="Bekijk details van ${product.shortName || product.name}">Bekijk Details</a>
                <button class="btn add-to-cart" data-id="${product.id}" aria-label="Voeg ${product.shortName || product.name} toe aan winkelwagen">Toevoegen aan winkelwagen</button>
            </div>
        </article>
    `;
};

const renderShopItems = () => {
    const shopContainer = document.querySelector('.product-list');
    const featuredContainer = document.querySelector('.featured-products-container');

    if (shopContainer) {
        shopContainer.innerHTML = PRODUCT_DATA.map(p => generateProductHTML(p, false)).join('');
    }

    if (featuredContainer) {
        const featuredItems = PRODUCT_DATA.slice(0, 3);
        featuredContainer.innerHTML = featuredItems.map(p => generateProductHTML(p, true)).join('');
    }
};

// =======================================================
// WINKELWAGEN LOGICA
// =======================================================

const updateCartTotals = () => {
    const totalsContainer = document.getElementById('cart-totals');
    if (!totalsContainer) return;

    let totalPriceIncBtw = 0;
    cartItems.forEach(item => {
        totalPriceIncBtw += item.price * item.quantity;
    });

    const totalPriceExBtw = totalPriceIncBtw / (1 + BTW_PERCENTAGE);
    const totalBtw = totalPriceIncBtw - totalPriceExBtw;

    totalsContainer.innerHTML = `
        <tr><td>Netto Prijs</td><td class="text-right">${formatPrice(totalPriceExBtw)}</td></tr>
        <tr><td>BTW (21%)</td><td class="text-right">${formatPrice(totalBtw)}</td></tr>
        <tr><td>TOTAAL (incl. BTW)</td><td class="text-right">${formatPrice(totalPriceIncBtw)}</td></tr>
    `;

    const table = document.querySelector('.cart-table');
    const emptyMessage = document.getElementById('empty-cart-message');
    const actions = document.querySelector('.cart-actions');
    
    if (cartItems.length > 0) {
        table.style.display = 'table';
        emptyMessage.style.display = 'none';
        actions.style.display = 'flex';
    } else {
        table.style.display = 'none';
        emptyMessage.style.display = 'block';
        actions.style.display = 'none';
    }
    
    saveData('cart', cartItems);
};

const renderCart = () => {
    const container = document.getElementById('cart-items');
    if (!container) return;
    
    container.innerHTML = '';

    cartItems.forEach(item => {
        const tr = document.createElement('tr');
        const totalItemPrice = item.price * item.quantity;
        const displayName = item.shortName || item.name;

        tr.innerHTML = `
            <td>
                ${displayName} 
                <span class="cart-quantity">(${item.quantity})</span>
                <button type="button" class="remove-item-btn" data-id="${item.id}" aria-label="Verwijder ${displayName} uit winkelwagen">❌</button>
            </td>
            <td class="text-right">${formatPrice(totalItemPrice)}</td>
        `;
        container.appendChild(tr);
    });
    
    updateCartTotals();
    attachCartEventListeners();
};

const addToCart = (productId) => {
    const product = PRODUCT_DATA.find(p => p.id === productId);
    if (!product) return;

    const existingItemIndex = cartItems.findIndex(item => item.id === productId);

    if (existingItemIndex > -1) {
        cartItems[existingItemIndex].quantity += 1;
    } else {
        cartItems.push({ ...product, quantity: 1 });
    }
    
    renderCart();
    showConfirmationMessage(`${product.shortName || product.name} toegevoegd aan winkelwagen!`);
};

const removeFromCart = (productId) => {
    cartItems = cartItems.filter(item => item.id !== productId);
    renderCart();
    showConfirmationMessage('Product verwijderd uit winkelwagen.', true);
};

const clearCart = () => {
    cartItems = [];
    renderCart();
    showConfirmationMessage('Winkelwagen is leeggemaakt.', true);
};

// =======================================================
// WISHLIST LOGICA
// =======================================================

const updateWishlistTotals = () => {
    const totalsContainer = document.getElementById('wishlist-totals');
    if (!totalsContainer) return;
    
    let totalPrice = 0;
    wishlistItems.forEach(item => {
        totalPrice += item.price;
    });

    totalsContainer.innerHTML = `
        <tr><td>Totaalprijs Wishlist</td><td class="text-right">${formatPrice(totalPrice)}</td></tr>
    `;
    
    const table = document.querySelector('.wishlist-table');
    const emptyMessage = document.getElementById('empty-wishlist-message');
    const transferBtn = document.getElementById('wishlist-to-cart-btn');

    if (wishlistItems.length > 0) {
        table.style.display = 'table';
        emptyMessage.style.display = 'none';
        if(transferBtn) transferBtn.style.display = 'block';
    } else {
        table.style.display = 'none';
        emptyMessage.style.display = 'block';
        if(transferBtn) transferBtn.style.display = 'none';
    }
    
    saveData('wishlist', wishlistItems);
};

const renderWishlist = () => {
    const container = document.getElementById('wishlist-items');
    if (!container) return;

    container.innerHTML = '';
    
    // Update de hart-icoontjes op de productkaarten
    document.querySelectorAll('.wishlist-toggle').forEach(btn => {
        const id = btn.dataset.id;
        const isActive = wishlistItems.some(item => item.id === id);
        btn.classList.toggle('active', isActive);
    });

    wishlistItems.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.shortName || item.name}</td>
            <td class="text-right">${formatPrice(item.price)}</td>
        `;
        container.appendChild(tr);
    });
    
    updateWishlistTotals();
};

const toggleWishlist = (productId) => {
    const product = PRODUCT_DATA.find(p => p.id === productId);
    if (!product) return;

    const existingItemIndex = wishlistItems.findIndex(item => item.id === productId);

    let message;
    if (existingItemIndex > -1) {
        wishlistItems.splice(existingItemIndex, 1);
        message = `${product.shortName || product.name} verwijderd van wishlist.`;
    } else {
        wishlistItems.push(product);
        message = `${product.shortName || product.name} toegevoegd aan wishlist!`;
    }

    // Her-render de items om de hartjes op de shop-pagina te updaten
    renderShopItems(); 
    renderWishlist();
    showConfirmationMessage(message);
};

const transferWishlistToCart = () => {
    if (wishlistItems.length === 0) {
        showConfirmationMessage('Je wishlist is al leeg.', true);
        return;
    }
    
    wishlistItems.forEach(item => {
        const existingItemIndex = cartItems.findIndex(cart => cart.id === item.id);
        if (existingItemIndex > -1) {
            cartItems[existingItemIndex].quantity += 1;
        } else {
            cartItems.push({ ...item, quantity: 1 });
        }
    });

    wishlistItems = [];

    renderCart();
    renderWishlist();
    showConfirmationMessage('Wishlist items toegevoegd aan winkelwagen!', false);
};

// =======================================================
// ALGEMEEN & BONUSSEN
// =======================================================

const showConfirmationMessage = (message, isRemoval = false) => {
    const toast = document.createElement('div');
    // ... [Toast styling en animatie code]
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.backgroundColor = isRemoval ? 'var(--primary-color)' : 'var(--secondary-color)';
    toast.style.color = isRemoval ? 'white' : 'var(--background-color)';
    toast.style.padding = '10px 20px';
    toast.style.borderRadius = '5px';
    toast.style.zIndex = '9999';
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '1';
    }, 10);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.addEventListener('transitionend', () => toast.remove());
    }, 3000);
};

const getCartTotalText = () => {
    // Bereken totaal rechtstreeks uit cartItems (robuster dan DOM-lezen)
    let total = 0;
    cartItems.forEach(item => {
        const p = Number(item.price) || 0;
        const q = Number(item.quantity) || 0;
        total += p * q;
    });
    return formatPrice(total);
};

const setupCheckoutModal = () => {
    const modal = document.createElement('div');
    modal.classList.add('modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('tabindex', '-1');
    // ... [Modal HTML code]
    modal.innerHTML = `
        <div class="modal-content" role="document">
            <button type="button" class="close-btn" aria-label="Sluit afrekenen">&times;</button>
            <h2 id="checkout-title">Afrekenen</h2>
            <p>Dit is de simulatie van de betaalpagina.</p>
            <p class="checkout-total">Totaal te betalen: ${getCartTotalText()}</p>
            <p>Bedankt voor uw bestelling bij TitansCollecting!</p>
        </div>
    `;
    document.body.appendChild(modal);

    const closeButton = modal.querySelector('.close-btn');
    const closeModal = () => {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };
    closeButton.onclick = closeModal;

    // Close on ESC
    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    window.onclick = (event) => {
        if (event.target === modal) {
            closeModal();
        }
    };
    
    return modal;
};

// =======================================================
// EVENT LISTENERS & INITIALISATIE
// =======================================================

const attachCartEventListeners = () => {
    document.querySelectorAll('.remove-item-btn').forEach(btn => {
        // Gebruik closure op het button-element zodat clicks op child nodes
        // toch de juiste dataset id gebruiken.
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            if (id) removeFromCart(id);
        });
    });
};

const attachGlobalEventListeners = () => {
    // Event Delegation: Luister naar alle klikken op body
    document.body.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        if (target.classList.contains('add-to-cart') && id) {
            addToCart(id);
        } else if (target.classList.contains('wishlist-toggle') && id) {
            toggleWishlist(id);
        }
    });

    // Keyboard activation for interactive spans/buttons (Enter / Space)
    document.body.addEventListener('keydown', (e) => {
        const target = e.target;
        if (!target) return;
        const isActivation = e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
        if (!isActivation) return;
        if (target.classList && target.classList.contains('add-to-cart') && target.dataset.id) {
            e.preventDefault();
            addToCart(target.dataset.id);
        } else if (target.classList && target.classList.contains('wishlist-toggle') && target.dataset.id) {
            e.preventDefault();
            toggleWishlist(target.dataset.id);
        }
    });

    const clearBtn = document.getElementById('clear-cart-btn');
    if (clearBtn) clearBtn.onclick = clearCart;

    const transferBtn = document.getElementById('wishlist-to-cart-btn');
    if (transferBtn) transferBtn.onclick = transferWishlistToCart;

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        const modal = setupCheckoutModal();
        checkoutBtn.onclick = () => {
            const totalPara = modal.querySelector('.checkout-total');
            if (totalPara) totalPara.textContent = `Totaal te betalen: ${getCartTotalText()}`;
            modal.style.display = 'flex';
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            // focus modal to enable ESC key handling
            modal.focus();
            // move focus to close button for immediate keyboard access
            const closeBtn = modal.querySelector('.close-btn');
            if (closeBtn) closeBtn.focus();
        };
    }
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Render de producten (Dynamische Content)
    renderShopItems(); 
    
    // 2. Initialiseer Cart/Wishlist staat (Local Storage)
    renderCart();
    renderWishlist();
    
    // 3. Koppel globale event handlers
    attachGlobalEventListeners();
});
window.addEventListener('DOMContentLoaded', event => {
    // Navbar shrink function
    var navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) return;
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink')
        } else {
            navbarCollapsible.classList.add('navbar-shrink')
        }
    };
    navbarShrink();
    document.addEventListener('scroll', navbarShrink);

    // Activate Bootstrap scrollspy on the main nav element
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            rootMargin: '0px 0px -40%',
        });
    }

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

    // ==========================
    // PRODUCT LISTING LOGIC
    // ==========================

    const perPage = 9;
    let currentPage = 1;

    function getCategoryFromUrl() {
        const params = new URLSearchParams(window.location.search);
        return params.get('category') || 'Tất cả';
    }

    function getFilteredProducts(products, category) {
        if (category === 'Tất cả') return products;
        return products.filter(p => p.category === category);
    }

    function truncateText(text, maxLength) {
        if (!text) return '';
        return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
    }

    function renderProducts(page, filteredProducts) {
        const productList = document.getElementById('product-list');
        if (!productList) return;
        productList.innerHTML = '';
        const start = (page - 1) * perPage;
        const end = Math.min(start + perPage, filteredProducts.length);
        for (let i = start; i < end; i++) {
            const p = filteredProducts[i];
            const html = `
            <div class="col">
                <div class="card h-100 shadow-sm">
                <a href="/startbootstrap-creative-gh-pages/page/ProductDetail/Detail.html?id=${p.id}">
                    <img src="${p.img}" class="card-img-top" alt="${p.name}">
                </a>
                <div class="card-body">
                    <h5 class="card-title">
                    <a href="/startbootstrap-creative-gh-pages/page/ProductDetail/Detail.html?id=${p.id}" class="text-decoration-none text-dark">
                        ${truncateText(p.name, 40)}
                    </a>
                    </h5>
                    <p class="card-text">${truncateText(p.desc, 60)}</p>
                    <a href="/startbootstrap-creative-gh-pages/page/ProductDetail/Detail.html?id=${p.id}" class="btn btn-primary btn-sm">View Details</a>
                    <button class="btn btn-outline-primary btn-sm float-end add-to-cart-btn" onclick="addToCart('${p.id}')">Add to Cart</button>
                </div>
                </div>
            </div>
            `;
            productList.innerHTML += html;
        }
    }

    // Hàm này sẽ được gán lên window để dùng trong HTML onclick
    window.addToCart = function(id) {
        let cart = JSON.parse(localStorage.getItem('cart')) || {};
        // id truyền vào có thể là số hoặc string, nên so sánh đều chuyển về string
        const product = window.products.find(p => String(p.id) === String(id));
        if (!product) return alert('Product not found!');
        if (cart[id]) {
            cart[id].quantity += 1;
        } else {
            cart[id] = {
                id: id,
                name: product.name,
                img: product.img,
                quantity: 1
            };
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        alert('Added to cart!');
    }

    function renderPagination(page, totalPages) {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;
        let html = `<nav aria-label="Page navigation"><ul class="pagination justify-content-center mb-0">`;

        // First page
        html += `<li class="page-item${page==1?' disabled':''}">
                    <a class="page-link" href="javascript:void(0)" onclick="gotoPage(1)" aria-label="First">&laquo;</a>
                </li>`;

        // Previous page
        html += `<li class="page-item${page==1?' disabled':''}">
                    <a class="page-link" href="javascript:void(0)" onclick="gotoPage(${page-1})" aria-label="Previous">&lt;</a>
                </li>`;

        // Page numbers (show max 5 pages)
        let start = Math.max(1, page-2);
        let end = Math.min(totalPages, page+2);
        if(page <= 2) end = Math.min(totalPages, 5);
        if(page >= totalPages-1) start = Math.max(1, totalPages-4);

        for(let i=start; i<=end; i++) {
            html += `<li class="page-item${i==page?' active':''}">
                        <a class="page-link" href="javascript:void(0)" onclick="gotoPage(${i})">${i}</a>
                    </li>`;
        }

        // Next page
        html += `<li class="page-item${page==totalPages?' disabled':''}">
                    <a class="page-link" href="javascript:void(0)" onclick="gotoPage(${page+1})" aria-label="Next">&gt;</a>
                </li>`;

        // Last page
        html += `<li class="page-item${page==totalPages?' disabled':''}">
                    <a class="page-link" href="javascript:void(0)" onclick="gotoPage(${totalPages})" aria-label="Last">&raquo;</a>
                </li>`;

        html += `</ul></nav>`;

        // Go to page input
        html += `
        <div class="d-flex justify-content-center align-items-center mt-2">
            <input type="number" id="gotoPageInput" min="1" max="${totalPages}" value="${page}" class="form-control form-control-sm mx-2" style="width: 70px; text-align:center;">
            <button onclick="gotoPageInput()" class="btn btn-primary btn-sm">Go</button>
        </div>`;

        pagination.innerHTML = html;
    }

    // Dùng closure để lưu filteredProducts & totalPages cho mỗi lần gọi
    let filteredProducts = [];
    let totalPages = 1;

    window.gotoPage = function(page) {
        if(page < 1) page = 1;
        if(page > totalPages) page = totalPages;
        currentPage = page;
        renderProducts(currentPage, filteredProducts);
        renderPagination(currentPage, totalPages);
    }

    window.gotoPageInput = function() {
        const val = parseInt(document.getElementById('gotoPageInput').value);
        if(!isNaN(val)) gotoPage(val);
    }

    // Hàm khởi tạo lại danh sách sản phẩm theo category
    function initProductList() {
        const category = getCategoryFromUrl();
        filteredProducts = getFilteredProducts(window.products || [], category);
        totalPages = Math.ceil(filteredProducts.length / perPage) || 1;
        gotoPage(1);
    }

    // Nếu có danh sách sản phẩm thì khởi động
    if (document.getElementById('product-list')) {
        initProductList();
    }

    // ==========================
    // PRODUCT DETAIL LOGIC
    // ==========================
    function getParam(name) {
        const url = new URL(window.location.href);
        return url.searchParams.get(name);
    }

    const productDetail = document.getElementById('product-detail');
    if (productDetail) {
        const id = getParam('id');
        const product = window.products.find(p => String(p.id) === String(id));
        if (!product) {
            productDetail.innerHTML = '<h2>Product not found!</h2>';
        } else {
            const images = product.images && product.images.length ? product.images : [product.img];
            const mainImg = images[0];
            productDetail.innerHTML = `
            <div class="container my-5">
                <div class="row justify-content-center">
                    <div class="col-lg-10">
                        <div class="bg-white shadow rounded-4 p-4">
                            <div class="row g-4">
                                <!-- Gallery trái -->
                                <div class="col-md-5">
                                    <div class="d-flex flex-column gap-3 align-items-start">
                                        <div class="d-flex flex-row gap-2 mb-2">
                                            ${images.map((img, i) => `
                                                <img src="${img}" class="img-thumbnail p-0 border-2 thumb-img ${i===0?'border-primary':''}" style="width:60px;height:60px;object-fit:cover;cursor:pointer;" data-index="${i}">
                                            `).join('')}
                                        </div>
                                        <img id="main-img" src="${mainImg}" class="rounded-3 border shadow-sm" style="width:100%;max-width:320px;object-fit:cover;" alt="${product.name}">
                                    </div>
                                </div>
                                <!-- Thông tin phải -->
                                <div class="col-md-7">
                                    <h2 class="fw-bold mb-3">${product.name}</h2>
                                    <div class="d-flex flex-column flex-md-row gap-3 mb-4">
                                        <button class="btn btn-primary btn-lg px-4" onclick="addToCart('${product.id}')">Add to cart</button>
                                        <button class="btn btn-outline-primary btn-lg px-4" onclick="addToCart('${product.id}')">Buy Now</button>
                                    </div>
                                    <h5 class="text-primary mb-2">Product Description</h5>
                                    <p>${product.desc || ''}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            `;

            // Sự kiện đổi ảnh chính khi click thumbnail
            document.querySelectorAll('.thumb-img').forEach(thumb => {
                thumb.addEventListener('click', function() {
                    document.getElementById('main-img').src = this.src;
                    document.querySelectorAll('.thumb-img').forEach(img => img.classList.remove('border-primary'));
                    this.classList.add('border-primary');
                });
            });
        }
    }

    // ============= CART PAGE =============
    function renderCart() {
        let cart = JSON.parse(localStorage.getItem('cart')) || {};
        let cartBody = document.getElementById('cart-body');
        let totalQty = 0;
        let html = '';
        let hasItem = false;

        for (let id in cart) {
            hasItem = true;
            let item = cart[id];
            totalQty += item.quantity;
            html += `
            <tr data-id="${id}">
                <td><img src="${item.img}" class="img-thumbnail" style="width:80px;height:60px;object-fit:cover;" alt="${item.name}"></td>
                <td>${item.name}</td>
                <td>
                    <input type="number" min="1" value="${item.quantity}" class="form-control form-control-sm cart-qty-input" style="width:70px;" data-id="${id}">
                </td>
                <td>
                    <button class="btn btn-sm btn-danger cart-remove-btn" data-id="${id}">Remove</button>
                </td>
            </tr>
            `;
        }

        if (hasItem) {
            html += `
            <tr>
                <td colspan="4" class="text-end">
                    <a href="/startbootstrap-creative-gh-pages/page/checkout.html" class="btn custom-checkout-btn">Go to Checkout</a>
                </td>
            </tr>
            `;
        } else {
            html = `<tr><td colspan="4" class="text-center text-muted">Your cart is empty!</td></tr>`;
        }

        if (cartBody) {
            cartBody.innerHTML = html;
            const totalQtyElem = document.getElementById('cart-total-qty');
            if (totalQtyElem) totalQtyElem.textContent = totalQty;
        }

        // Sự kiện thay đổi số lượng
        document.querySelectorAll('.cart-qty-input').forEach(input => {
            input.onchange = function() {
                let id = this.dataset.id;
                let val = parseInt(this.value);
                if (val < 1) val = 1;
                cart[id].quantity = val;
                localStorage.setItem('cart', JSON.stringify(cart));
                renderCart();
            }
        });

        // Sự kiện xóa sản phẩm
        document.querySelectorAll('.cart-remove-btn').forEach(btn => {
            btn.onclick = function() {
                let id = this.dataset.id;
                delete cart[id];
                localStorage.setItem('cart', JSON.stringify(cart));
                renderCart();
            }
        });
    }
    // Nếu có bảng cart thì render cart
    if (document.getElementById('cart-body')) {
        renderCart();
    }
    });
    function getCart() {
    let cart = JSON.parse(localStorage.getItem('cart')) || {};
    if (Array.isArray(cart)) return cart;
    return Object.values(cart);
    }

    function renderCartTable() {
        const cart = getCart();
        const tbody = document.querySelector('#cart-table tbody');
        tbody.innerHTML = '';
        if (!cart.length) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Your cart is empty.</td></tr>';
            return;
        }
        cart.forEach(item => {
            tbody.innerHTML += `
                <tr>
                    <td><img src="${item.img || item.image}" alt="${item.name}" style="width:48px;height:48px;object-fit:contain;" class="rounded"></td>
                    <td>${item.name}</td>
                    <td>${item.quantity || item.qty}</td>
                </tr>
            `;
        });
    }

    // Gọi khi trang load
    document.addEventListener('DOMContentLoaded', function() {
        if (document.querySelector('#cart-table tbody')) {
            renderCartTable();
        }

    document.getElementById('checkout-form').addEventListener('submit', function(e) {
    e.preventDefault();

    // 2. Xóa sạch giỏ hàng (tuỳ bạn lưu giỏ hàng kiểu gì)
    // Ví dụ: nếu bạn lưu trong localStorage
    localStorage.removeItem('cart'); // hoặc tên key bạn dùng
    window.location.href = '/startbootstrap-creative-gh-pages/page/thanks.html';
    });
});

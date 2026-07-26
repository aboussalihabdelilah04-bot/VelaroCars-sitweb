/* ============================================
   VelaroCar - Excursions Page Logic
   ============================================ */

(function() {
    'use strict';

    var grid = document.getElementById('excursions-grid');
    var cityFilter = document.getElementById('filter-city');
    var difficultyFilter = document.getElementById('filter-difficulty');
    var priceFilter = document.getElementById('filter-price');
    var durationFilter = document.getElementById('filter-duration');
    var searchInput = document.getElementById('filter-search');
    var sortSelect = document.getElementById('filter-sort');
    var countEl = document.getElementById('excursions-count');
    var detailModal = document.getElementById('excursion-detail-modal');

    var filteredExcursions = [];

    function populateCityFilter() {
        if (!cityFilter) return;
        var cities = [];
        EXCURSIONS.forEach(function(e) { if (cities.indexOf(e.city) === -1) cities.push(e.city); });
        cities.sort();
        cities.forEach(function(c) {
            var opt = document.createElement('option');
            opt.value = c;
            opt.textContent = c;
            cityFilter.appendChild(opt);
        });
    }

    function filterExcursions() {
        filteredExcursions = EXCURSIONS.filter(function(e) {
            if (cityFilter && cityFilter.value && e.city !== cityFilter.value) return false;
            if (difficultyFilter && difficultyFilter.value && e.difficulty !== difficultyFilter.value) return false;
            if (priceFilter && priceFilter.value) {
                var range = priceFilter.value.split('-');
                var min = parseInt(range[0]);
                var max = parseInt(range[1]) || Infinity;
                if (e.price < min || e.price > max) return false;
            }
            if (durationFilter && durationFilter.value) {
                var hours = e.durationHours || 0;
                if (durationFilter.value === 'half' && hours > 5) return false;
                if (durationFilter.value === 'full' && (hours < 6 || hours > 12)) return false;
                if (durationFilter.value === 'multi' && hours <= 12) return false;
            }
            if (searchInput && searchInput.value.trim()) {
                var q = searchInput.value.trim().toLowerCase();
                if (e.name.toLowerCase().indexOf(q) === -1 && e.city.toLowerCase().indexOf(q) === -1 && e.description.toLowerCase().indexOf(q) === -1) return false;
            }
            return true;
        });

        var sortVal = sortSelect ? sortSelect.value : 'default';
        switch (sortVal) {
            case 'price-asc': filteredExcursions.sort(function(a, b) { return a.price - b.price; }); break;
            case 'price-desc': filteredExcursions.sort(function(a, b) { return b.price - a.price; }); break;
            case 'rating': filteredExcursions.sort(function(a, b) { return b.rating - a.rating; }); break;
            case 'name': filteredExcursions.sort(function(a, b) { return a.name.localeCompare(b.name); }); break;
            default: filteredExcursions.sort(function(a, b) { return b.rating - a.rating; });
        }

        renderExcursions();
    }

    function renderExcursions() {
        if (!grid) return;
        if (countEl) countEl.textContent = filteredExcursions.length;

        if (filteredExcursions.length === 0) {
            grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:4rem 1rem;color:#64748b;">' +
                '<i class="fas fa-mountain" style="font-size:48px;color:#cbd5e1;margin-bottom:1rem;display:block;"></i>' +
                '<h3 style="color:#334155;margin-bottom:0.5rem;">Aucune excursion trouvée</h3>' +
                '<p>Essayez de modifier vos filtres.</p></div>';
            return;
        }

        var favs = getFavorites();
        grid.innerHTML = filteredExcursions.map(function(exc) {
            var isFav = favs.indexOf(exc.id) > -1;
            return '<div class="product-card" data-id="' + exc.id + '">' +
                '<div class="product-card-image">' +
                    '<img src="' + exc.image + '" alt="' + exc.name + '" loading="lazy">' +
                    '<span class="product-card-badge">' + exc.city + '</span>' +
                    '<button class="product-card-fav ' + (isFav ? 'active' : '') + '" data-id="' + exc.id + '">' + (isFav ? '❤️' : '🤍') + '</button>' +
                '</div>' +
                '<div class="product-card-body">' +
                    '<div class="product-card-location"><i class="fas fa-map-marker-alt"></i> ' + exc.city + '</div>' +
                    '<h3 class="product-card-title">' + exc.name + '</h3>' +
                    '<p style="font-size:0.85rem;color:var(--gray-500);margin-bottom:1rem;line-height:1.5;">' + exc.description.substring(0, 100) + '...</p>' +
                    '<div class="product-card-features">' +
                        '<span class="product-feature-tag"><i class="fas fa-clock"></i> ' + exc.duration + '</span>' +
                        '<span class="product-feature-tag"><i class="fas fa-signal"></i> ' + exc.difficulty + '</span>' +
                        '<span class="product-feature-tag"><i class="fas fa-users"></i> ' + exc.included.length + ' inclus</span>' +
                    '</div>' +
                    '<div class="product-card-footer">' +
                        '<div class="product-card-price">' + formatPrice(exc.price) + ' <span>/ pers.</span></div>' +
                        '<div style="display:flex;gap:0.5rem;">' +
                            '<button class="btn btn-outline-dark btn-sm detail-btn" data-id="' + exc.id + '"><i class="fas fa-eye"></i> Détails</button>' +
                            '<button class="btn btn-primary btn-sm reserve-btn" data-id="' + exc.id + '"><i class="fas fa-calendar-check"></i> Réserver</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('');

        initFavButtons();
        initDetailButtons();
        initReserveButtons();
    }

    function initFavButtons() {
        document.querySelectorAll('.product-card-fav').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                var id = this.dataset.id;
                var favs = getFavorites();
                var idx = favs.indexOf(id);
                if (idx > -1) favs.splice(idx, 1); else favs.push(id);
                saveFavorites(favs);
                document.querySelectorAll('.fav-count').forEach(function(el) {
                    el.textContent = favs.length;
                    el.style.display = favs.length > 0 ? 'flex' : 'none';
                });
                document.querySelectorAll('.product-card-fav[data-id="' + id + '"]').forEach(function(b) {
                    var isF = favs.indexOf(id) > -1;
                    b.classList.toggle('active', isF);
                    b.innerHTML = isF ? '❤️' : '🤍';
                });
            });
        });
    }

    function initDetailButtons() {
        document.querySelectorAll('.detail-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                var exc = EXCURSIONS.find(function(x) { return x.id === btn.dataset.id; });
                if (exc) showExcursionDetail(exc);
            });
        });
    }

    function showExcursionDetail(exc) {
        if (!detailModal) return;
        detailModal.querySelector('.detail-name').textContent = exc.name;
        detailModal.querySelector('.detail-city').innerHTML = '<i class="fas fa-map-marker-alt"></i> ' + exc.city;
        detailModal.querySelector('.detail-image').src = exc.image;
        detailModal.querySelector('.detail-image').alt = exc.name;
        detailModal.querySelector('.detail-price').textContent = formatPrice(exc.price) + ' / personne';
        detailModal.querySelector('.detail-description').textContent = exc.description;
        detailModal.querySelector('.detail-duration').innerHTML = '<i class="fas fa-clock"></i> ' + exc.duration;
        detailModal.querySelector('.detail-difficulty').innerHTML = '<i class="fas fa-signal"></i> ' + exc.difficulty;

        // Gallery
        var body = detailModal.querySelector('.modal-body');
        var oldGallery = body.querySelector('.detail-gallery');
        if (oldGallery) oldGallery.remove();
        var imgs = exc.images && exc.images.length > 1 ? exc.images : null;
        if (imgs) {
            var gal = document.createElement('div');
            gal.className = 'detail-gallery';
            gal.style.cssText = 'display:flex;gap:0.5rem;overflow-x:auto;margin-bottom:1rem;padding-bottom:0.5rem;';
            imgs.forEach(function(src, i) {
                var thumb = document.createElement('img');
                thumb.src = src;
                thumb.alt = exc.name + ' ' + (i + 1);
                thumb.style.cssText = 'width:80px;height:60px;object-fit:cover;border-radius:8px;cursor:pointer;flex-shrink:0;opacity:' + (i === 0 ? '1' : '0.6') + ';border:2px solid ' + (i === 0 ? 'var(--accent)' : 'transparent') + ';transition:all 0.2s;';
                thumb.addEventListener('click', function() {
                    detailModal.querySelector('.detail-image').src = src;
                    gal.querySelectorAll('img').forEach(function(t) { t.style.opacity = '0.5'; t.style.borderColor = 'transparent'; });
                    thumb.style.opacity = '1';
                    thumb.style.borderColor = 'var(--accent)';
                });
                gal.appendChild(thumb);
            });
            body.insertBefore(gal, body.querySelector('.detail-location'));
        }

        // Program
        var programHtml = exc.program.map(function(p) {
            return '<div style="display:flex;gap:1rem;margin-bottom:0.75rem;">' +
                '<span style="font-weight:600;color:var(--accent);white-space:nowrap;min-width:60px;">' + p.time + '</span>' +
                '<span>' + p.activity + '</span></div>';
        }).join('');
        detailModal.querySelector('.detail-program').innerHTML = programHtml;

        // Included / Not included
        detailModal.querySelector('.detail-included').innerHTML = exc.included.map(function(i) {
            return '<li style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.25rem;"><i class="fas fa-check-circle" style="color:var(--success);"></i> ' + i + '</li>';
        }).join('');
        detailModal.querySelector('.detail-not-included').innerHTML = exc.notIncluded.map(function(i) {
            return '<li style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.25rem;"><i class="fas fa-times-circle" style="color:var(--danger);"></i> ' + i + '</li>';
        }).join('');

        detailModal.querySelector('.detail-reserve-btn').dataset.id = exc.id;
        detailModal.classList.add('active');
        document.body.classList.add('no-scroll');
    }

    function initReserveButtons() {
        document.querySelectorAll('.reserve-btn').forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                var exc = EXCURSIONS.find(function(x) { return x.id === btn.dataset.id; });
                if (exc) openReservationModal(exc);
            });
        });
        var detailReserve = detailModal ? detailModal.querySelector('.detail-reserve-btn') : null;
        if (detailReserve) {
            detailReserve.addEventListener('click', function() {
                detailModal.classList.remove('active');
                var exc = EXCURSIONS.find(function(x) { return x.id === this.dataset.id; });
                if (exc) openReservationModal(exc);
            });
        }
    }

    function openReservationModal(exc) {
        var modal = document.getElementById('reservation-modal');
        if (!modal) return;
        modal.querySelector('.modal-product-name').textContent = exc.name;
        modal.querySelector('.modal-product-image').src = exc.image;
        modal.querySelector('.modal-product-price').textContent = formatPrice(exc.price) + ' / personne';
        modal.querySelector('.modal-product-type').value = 'excursion';
        modal.querySelector('.modal-product-id').value = exc.id;
        modal.querySelector('.modal-product-name-input').value = exc.name;
        modal.classList.add('active');
        document.body.classList.add('no-scroll');
    }

    /* --- Init --- */
    populateCityFilter();
    filterExcursions();

    [cityFilter, difficultyFilter, priceFilter, durationFilter, sortSelect].forEach(function(el) {
        if (el) el.addEventListener('change', filterExcursions);
    });
    if (searchInput) searchInput.addEventListener('input', filterExcursions);

    [detailModal, document.getElementById('reservation-modal')].forEach(function(modal) {
        if (modal) {
            var closeBtn = modal.querySelector('.modal-close');
            if (closeBtn) closeBtn.addEventListener('click', function() { modal.classList.remove('active'); document.body.classList.remove('no-scroll'); });
            modal.addEventListener('click', function(e) { if (e.target === modal) { modal.classList.remove('active'); document.body.classList.remove('no-scroll'); } });
        }
    });

    var resForm = document.getElementById('reservation-form');
    if (resForm) {
        resForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var fd = new FormData(resForm);
            var data = {};
            fd.forEach(function(v, k) { data[k] = v; });

            if (!data.firstName || !data.lastName || !data.phone || !data.email || !data.startDate || !data.endDate) {
                VelaroCar.showToast('error', 'Erreur', 'Veuillez remplir tous les champs obligatoires.');
                return;
            }

            var exc = EXCURSIONS.find(function(x) { return x.id === data.productId; });
            var reservation = {
                id: generateId(),
                type: 'excursion',
                productId: data.productId,
                productName: data.productName,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                email: data.email,
                startDate: data.startDate,
                endDate: data.endDate,
                message: data.message || '',
                status: 'pending',
                createdAt: new Date().toISOString(),
                pricePerDay: exc ? exc.price : 0
            };

            var reservations = getReservationData();
            reservations.push(reservation);
            saveReservationData(reservations);

            var userData = getUserData() || { reservations: [] };
            if (!userData.reservations) userData.reservations = [];
            userData.reservations.push(reservation);
            saveUserData(userData);

            // Send email via EmailJS
            VelaroCarEmail.sendReservation(reservation, function() {}, function() {});

            document.getElementById('reservation-modal').classList.remove('active');
            document.body.classList.remove('no-scroll');
            VelaroCar.showToast('success', 'Réservation envoyée !', 'Votre réservation #' + reservation.id + ' a été enregistrée.');
            setTimeout(function() { window.location.href = 'confirmation.html?id=' + reservation.id; }, 1500);
        });
    }

})();

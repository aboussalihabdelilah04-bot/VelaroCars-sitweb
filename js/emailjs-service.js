/* ============================================
   VelaroCar - EmailJS Service (Fixed)
   ============================================ */

(function() {
    'use strict';

    /* ============================================
       CONFIGURATION
       ============================================ */
    var CONFIG = {
        publicKey: 'MJrKimUrLGqMUGpZk',
        serviceID: 'service_wmxz33b',
        reservationTemplateID: 'template_ejeiwhj',
        contactTemplateID: 'template_0yjbe1m',
        recipientEmail: 'velarocars26@gmail.com'
    };

    /* --- Initialize EmailJS once --- */
    var initialized = false;
    function initEmailJS() {
        if (initialized) return;
        if (typeof emailjs === 'undefined') {
            console.error('[VelaroCar Email] EmailJS SDK non chargé. Vérifiez la connexion internet.');
            return;
        }
        try {
            emailjs.init({ publicKey: CONFIG.publicKey });
            initialized = true;
            console.log('[VelaroCar Email] Initialisé avec succès. Public Key:', CONFIG.publicKey);
        } catch (err) {
            console.error('[VelaroCar Email] Erreur initialisation:', err);
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEmailJS);
    } else {
        initEmailJS();
    }

    /* --- Calculate days between dates --- */
    function calculateDays(start, end) {
        var s = new Date(start);
        var e = new Date(end);
        var diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 1;
    }

    /* --- Prevent double send --- */
    var sending = { reservation: false, contact: false };

    /* --- Send reservation email --- */
    function sendReservation(reservation, onSuccess, onError) {
        console.log('[VelaroCar Email] sendReservation called:', reservation.id);

        if (!initialized) {
            console.error('[VelaroCar Email] Non initialisé. Tentative de ré-init...');
            initEmailJS();
            if (!initialized) {
                console.error('[VelaroCar Email] Échec initialisation. Envoi annulé.');
                if (onError) onError('SDK non initialisé');
                return;
            }
        }

        if (sending.reservation) {
            console.warn('[VelaroCar Email] Envoi déjà en cours, ignoré.');
            return;
        }
        sending.reservation = true;

        var typeLabels = { voiture: 'Voiture', moto: 'Moto', maison: 'Maison', excursion: 'Excursion' };
        var days = calculateDays(reservation.startDate, reservation.endDate);
        var subtotal = reservation.pricePerDay * days;
        var tax = Math.round(subtotal * 0.1);
        var total = subtotal + tax;

        var params = {
            to_email: CONFIG.recipientEmail,
            reservation_id: reservation.id,
            type: typeLabels[reservation.type] || reservation.type,
            product_name: reservation.productName,
            first_name: reservation.firstName,
            last_name: reservation.lastName,
            phone: reservation.phone,
            email: reservation.email,
            start_date: reservation.startDate,
            end_date: reservation.endDate,
            days: String(days),
            price_per_day: String(reservation.pricePerDay),
            subtotal: String(subtotal),
            tax: String(tax),
            total: String(total),
            message: reservation.message || 'Aucun message',
            created_at: new Date(reservation.createdAt).toLocaleDateString('fr-FR')
        };

        console.log('[VelaroCar Email] Sending reservation with params:', params);
        console.log('[VelaroCar Email] Service:', CONFIG.serviceID, '| Template:', CONFIG.reservationTemplateID);

        emailjs.send(CONFIG.serviceID, CONFIG.reservationTemplateID, params)
            .then(function(response) {
                console.log('[VelaroCar Email] Reservation envoyée avec succès:', response.status, response.text);
                sending.reservation = false;
                if (onSuccess) onSuccess(response);
            })
            .catch(function(err) {
                console.error('[VelaroCar Email] Erreur envoi réservation:', err);
                if (err.status) console.error('[VelaroCar Email] Status HTTP:', err.status);
                if (err.text) console.error('[VelaroCar Email] Réponse:', err.text);
                sending.reservation = false;
                if (onError) onError(err);
            });
    }

    /* --- Send contact email --- */
    function sendContact(data, onSuccess, onError) {
        console.log('[VelaroCar Email] sendContact called:', data.name, data.email);

        if (!initialized) {
            console.error('[VelaroCar Email] Non initialisé. Tentative de ré-init...');
            initEmailJS();
            if (!initialized) {
                console.error('[VelaroCar Email] Échec initialisation. Envoi annulé.');
                if (onError) onError('SDK non initialisé');
                return;
            }
        }

        if (sending.contact) {
            console.warn('[VelaroCar Email] Envoi contact déjà en cours, ignoré.');
            return;
        }
        sending.contact = true;

        var params = {
            to_email: CONFIG.recipientEmail,
            from_name: data.name,
            from_email: data.email,
            phone: data.phone,
            subject: data.subject,
            message: data.message,
            sent_at: new Date().toLocaleDateString('fr-FR')
        };

        console.log('[VelaroCar Email] Sending contact with params:', params);
        console.log('[VelaroCar Email] Service:', CONFIG.serviceID, '| Template:', CONFIG.contactTemplateID);

        emailjs.send(CONFIG.serviceID, CONFIG.contactTemplateID, params)
            .then(function(response) {
                console.log('[VelaroCar Email] Contact envoyé avec succès:', response.status, response.text);
                sending.contact = false;
                if (onSuccess) onSuccess(response);
            })
            .catch(function(err) {
                console.error('[VelaroCar Email] Erreur envoi contact:', err);
                if (err.status) console.error('[VelaroCar Email] Status HTTP:', err.status);
                if (err.text) console.error('[VelaroCar Email] Réponse:', err.text);
                sending.contact = false;
                if (onError) onError(err);
            });
    }

    /* --- Expose globally --- */
    window.VelaroCarEmail = {
        sendReservation: sendReservation,
        sendContact: sendContact,
        config: CONFIG
    };

})();/* ============================================
   MOTOS
   ============================================ */
const MOTOS = [
    {
        id: "moto-001",
        name: "Honda CB500F",
        brand: "Honda",
        year: 2023,
        engine: "500cc",
        type: "Roadster",
        pricePerDay: 200,
        image: "images/motos/honda-cb500f/main.png",
        images: [
            "images/motos/honda-cb500f/main.png",
            "images/motos/honda-cb500f/1.png",
            "images/motos/honda-cb500f/2.png",
            "images/motos/honda-cb500f/3.png",
            "images/motos/honda-cb500f/4.png    "
        ],
        features: ["ABS", "Bluetooth", "USB"],
        available: true,
        rating: 4.7,
        reviews: 22
    },
    {
        id: "moto-002",
        name: "Yamaha MT-07",
        brand: "Yamaha",
        year: 2024,
        engine: "689cc",
        type: "Roadster",
        pricePerDay: 280,
        image: "images/motos/yamaha-mt07/main.png",
        images: [
            "images/motos/yamaha-mt07/main.png",
            "images/motos/yamaha-mt07/1.png",
            "images/motos/yamaha-mt07/2.png",
            "images/motos/yamaha-mt07/3.png",
            "images/motos/yamaha-mt07/4.png"
        ],
        features: ["ABS", "Traction Control", "Bluetooth"],
        available: true,
        rating: 4.8,
        reviews: 34
    },
    {
        id: "moto-003",
        name: "BMW R 1250 GS",
        brand: "BMW",
        year: 2024,
        engine: "1254cc",
        type: "Trail",
        pricePerDay: 500,
        image: "images/motos/bmw-r1250gs/main.png",
        images: [
            "images/motos/bmw-r1250gs/main.png",
            "images/motos/bmw-r1250gs/1.png",
            "images/motos/bmw-r1250gs/2.png",
            "images/motos/bmw-r1250gs/3.png",
            "images/motos/bmw-r1250gs/4.png"
        ],
        features: ["ABS", "Traction Control", "ESA", "GPS", "Cruise Control", "Mode Rain/Road"],
        available: true,
        rating: 5.0,
        reviews: 28
    },
    {
        id: "moto-004",
        name: "Kawasaki Z900",
        brand: "Kawasaki",
        year: 2023,
        engine: "948cc",
        type: "Roadster",
        pricePerDay: 350,
        image: "images/motos/kawasaki-z900/main.png",
        images: [
            "images/motos/kawasaki-z900/main.png",
            "images/motos/kawasaki-z900/1.png",
            "images/motos/kawasaki-z900/2.png",
            "images/motos/kawasaki-z900/3.png",
            "images/motos/kawasaki-z900/4.png"
        ],
        features: ["ABS", "Traction Control", "Bluetooth", "Mode conduite"],
        available: true,
        rating: 4.8,
        reviews: 26
    },
    {
        id: "moto-005",
        name: "Honda Africa Twin",
        brand: "Honda",
        year: 2024,
        engine: "1084cc",
        type: "Trail",
        pricePerDay: 450,
        image: "images/motos/honda-africa-twin/main.png",
        images: [
            "images/motos/honda-africa-twin/main.png",
            "images/motos/honda-africa-twin/1.png",
            "images/motos/honda-africa-twin/2.png",
            "images/motos/honda-africa-twin/3.png",
            "images/motos/honda-africa-twin/4.png"
        ],
        features: ["ABS", "Traction Control", "GPS", "4x4 mode", "Cruise Control"],
        available: true,
        rating: 4.9,
        reviews: 19
    },
    {
        id: "moto-006",
        name: "Vespa Primavera 150",
        brand: "Vespa",
        year: 2024,
        engine: "150cc",
        type: "Scooter",
        pricePerDay: 150,
        image: "images/motos/vespa-primavera/main.png",
        images: [
            "images/motos/vespa-primavera/main.png",
            "images/motos/vespa-primavera/1.png",
            "images/motos/vespa-primavera/2.png",
            "images/motos/vespa-primavera/3.png",
            "images/motos/vespa-primavera/4.png"
        ],
        features: ["Bluetooth", "USB", "Stockage sous-selle"],
        available: true,
        rating: 4.6,
        reviews: 41
    },
    {
        id: "moto-007",
        name: "Yamaha Ténéré 700",
        brand: "Yamaha",
        year: 2024,
        engine: "689cc",
        type: "Trail",
        pricePerDay: 380,
        image: "images/motos/yamaha-tenere-700/main.png",
        images: [
            "images/motos/yamaha-tenere-700/main.png",
            "images/motos/yamaha-tenere-700/1.png",
            "images/motos/yamaha-tenere-700/2.png",
            "images/motos/yamaha-tenere-700/3.png",
            "images/motos/yamaha-tenere-700/4.png"
        ],
        features: ["ABS", "GPS", "USB", "Crochet sacoches"],
        available: true,
        rating: 4.8,
        reviews: 17
    },
    {
        id: "moto-008",
        name: "Harley-Davidson Street Glide",
        brand: "Harley-Davidson",
        year: 2023,
        engine: "1868cc",
        type: "Cruiser",
        pricePerDay: 600,
        image: "images/motos/harley-street-glide/main.png",
        images: [
            "images/motos/harley-street-glide/main.png",
            "images/motos/harley-street-glide/1.png",
            "images/motos/harley-street-glide/2.png",
            "images/motos/harley-street-glide/3.png",
            "images/motos/harley-street-glide/4.png"
        ],
        features: ["ABS", "GPS", "Son premium", "Cruise Control", "Top case"],
        available: true,
        rating: 4.9,
        reviews: 15
    },
    {
        id: "moto-009",
        name: "Yamaha Timax 560 ",
        brand: "Yamaha",
        year: 2024,
        engine: "1868cc",
        type: "trail",
        pricePerDay: 600,
        image: "images/motos/yamaha-timax-560/main.png",
        images: [
            "images/motos/yamaha-timax-560/main.png",
            "images/motos/yamaha-timax-560/1.png",
            "images/motos/yamaha-timax-560/2.png",
            "images/motos/yamaha-timax-560/3.png",
            "images/motos/yamaha-timax-560/4.png"
        ],
        features: ["ABS", "GPS", "Son premium", "Cruise Control", "Top case"],
        available: true,
        rating: 5.0,
        reviews: 40
    },
    {
        id: "moto-0010",
        name: "Honda sh 350 ",
        brand: "Honda",
        year: 2025,
        engine: "SH350i",
        type: "trail",
        pricePerDay: 500,
        image: "images/motos/honda-sh-350/main.png",
        images: [
            "images/motos/honda-sh-350/main.png",
            "images/motos/honda-sh-350/1.png",
            "images/motos/honda-sh-350/2.png",
            "images/motos/honda-sh-350/3.png",
            "images/motos/honda-sh-350/4.png"
        ],
        features: ["ABS", "GPS", "Son premium", "Cruise Control", "Top case"],
        available: true,
        rating: 4.9,
        reviews: 33
    }
];


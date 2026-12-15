'use strict';
/* ================= Port Marché — frontend ================= */
const POLICY = {
  fr: "Port Marché est une plateforme qui met les gens en relation. Tout accord, paiement ou livraison se fait directement entre l'acheteur et le vendeur (ou le transporteur). Port Marché et Top1 Energy ne font partie d'aucun accord entre utilisateurs et ne sont pas responsables des affaires conclues entre utilisateurs. Exception : avec le service « Nous vendons pour vous », si le vendeur le demande et l'accepte, Port Marché vend le conteneur pour le vendeur et garde 20 % du prix de vente (le vendeur reçoit 80 %).",
  en: "Port Marché is a platform that connects people. Any agreement, payment, or delivery is made directly between the buyer and the seller (or transporter). Port Marché and Top1 Energy are not part of any agreement between users and are not responsible for deals made between users. Exception: with the Sell-for-You service, if the seller asks and agrees, Port Marché sells the container for the seller and keeps 20% of the sale price (the seller receives 80%)."
};
const I18N = {
  fr: {
    hero_title: "Conteneurs en route vers les ports du monde entier, à vendre avant l'arrivée.",
    hero_sub: "Basé en Afrique de l'Ouest, ouvert au monde entier. Annoncez votre conteneur 10 à 15 jours avant son arrivée au port. Les acheteurs voient le contenu, le poids, le fret et le prix, et vous contactent sur WhatsApp.",
    other_port: "Autre port (n'importe où dans le monde)", port_name: "Nom du port", country: "Pays",
    ports_base_intro: "L'Afrique de l'Ouest est notre base — les ports d'attache de Port Marché, avec leurs sites officiels.",
    ports_world: "Port Marché est ouvert au monde entier : les vendeurs peuvent publier des conteneurs à destination de n'importe quel port de la planète — choisissez « Autre port » en publiant.",
    post_container: "Publier un conteneur", see_listings: "Voir les annonces",
    stat_active: "annonces actives", stat_soon: "arrivent sous 15 jours", stat_ports: "ports",
    tab_market: "Annonces", tab_auctions: "Enchères des ports", tab_delivery: "Livraison", tab_news: "Actualités des ports", tab_ports: "Ports", tab_account: "Mon compte",
    search_ph: "Rechercher : panneaux, voitures, riz…", all_ports: "Tous les ports", all_cats: "Toutes catégories", all_dates: "Toutes dates",
    within10: "Sous 10 jours", within15: "Sous 15 jours", within30: "Sous 30 jours", my_listings: "Mes annonces",
    no_listings: "Aucune annonce pour le moment. Soyez le premier à publier un conteneur.",
    auctions_intro: "Conteneurs et marchandises mis aux enchères par les ports eux-mêmes. Port Marché les affiche seulement — la vente se fait avec le port.",
    no_auctions: "Aucune enchère de port en ce moment.",
    delivery_intro: "La livraison entre utilisateurs : les transporteurs proposent leurs trajets, les acheteurs et vendeurs demandent une livraison. Vous vous arrangez et vous vous payez directement — Port Marché vous met seulement en relation.",
    d_all: "Offres et demandes", d_offers: "Offres de livraison", d_requests: "Demandes de livraison", d_post: "Publier une livraison",
    no_deliveries: "Aucune publication de livraison pour le moment.",
    news_intro: "Nouvelles et mises à jour des ports eux-mêmes — horaires, travaux, enchères et annonces.",
    no_news: "Aucune actualité de port pour le moment.", source: "Source",
    login: "Se connecter", signup: "Créer un compte gratuit", signup_btn: "Inscription gratuite", logout: "Se déconnecter",
    phone: "Numéro WhatsApp (avec indicatif pays)", password: "Mot de passe",
    full_name: "Nom complet (prénom et nom de famille)", business_since: "Année de création de votre entreprise",
    info_rule: "Informations réelles uniquement : votre nom complet et votre numéro WhatsApp complet avec l'indicatif du pays, pour que les autres utilisateurs puissent passer des accords avec vous.",
    my_posts: "Tout ce que j'ai publié", my_empty: "Rien n'a encore été publié depuis ce compte ou ce téléphone.",
    is_auction: "C'est une enchère du port (c'est le port qui vend)", title: "Titre", category: "Catégorie", port: "Port de destination",
    load_type: "Type de charge", load_whole: "Conteneur entier", load_half: "Demi-conteneur", load_other: "Autre charge (voitures, marchandise mixte…)",
    contents: "Contenu", weight: "Poids", freight: "Fret", price: "Prix", arrival: "Date d'arrivée",
    publish_free: "Publier — c'est gratuit",
    d_kind: "Type", d_offer: "Je propose une livraison (transporteur / chauffeur)", d_request: "J'ai besoin d'une livraison",
    from: "De", to: "Vers", vehicle: "Véhicule / capacité", cargo: "Ce qu'il faut transporter",
    veh_truck: "Camion", veh_whole: "Transport de conteneur entier", veh_half: "Demi-charge", veh_car: "Porte-voitures", veh_other: "Autre",
    cargo_cars: "Voitures", cargo_other: "Autre marchandise", details: "Détails", date: "Date", contact_price: "Me contacter pour le prix",
    contact_wa: "Contacter sur WhatsApp", remove: "Retirer", official_site: "Site officiel du port",
    seller: "Vendeur", by_port: "Enchère du port de", arrives_in: "Arrive dans", days: "jours", arrived: "Arrivé", today: "Aujourd'hui",
    wa_listing: "Bonjour, je suis intéressé par votre annonce sur Port Marché : ", wa_delivery_offer: "Bonjour, votre offre de livraison sur Port Marché m'intéresse : ",
    wa_delivery_request: "Bonjour, je peux répondre à votre demande de livraison sur Port Marché : ",
    err_name: "Entrez votre nom complet (prénom + nom de famille, sans surnom).",
    err_phone: "Entrez le numéro WhatsApp complet avec l'indicatif du pays (ex. +221…).",
    err_fields: "Vérifiez les champs du formulaire.", err_password: "Mot de passe : 6 caractères minimum.",
    err_year: "Entrez l'année de création de votre entreprise (ex. 2015).", err_exists: "Un compte existe déjà avec ce numéro.",
    err_login: "Numéro ou mot de passe incorrect.", err_generic: "Quelque chose s'est mal passé. Réessayez.",
    published: "Publié !", removed: "Retiré.", welcome: "Bienvenue", logged_out: "Vous êtes déconnecté.",
    trust: "Niveau de confiance", in_business_since: "En activité depuis", posts_on_platform: "publications sur la plateforme",
    level_Member: "Membre", level_Silver: "Argent", level_Gold: "Or", level_Platinum: "Platine",
    foot_line: "Port Marché est un service de Top1 Energy — Buy. Pack. Ship. Deliver.",
    usa_title: "Vous cherchez quelque chose aux États-Unis ?",
    cap_container: "Chargement de panneaux solaires dans un conteneur, prêt pour l'export",
    cap_shoes: "Chaussures d'occasion, appariées et prêtes pour l'export",
    cap_bikes_yard: "Stock de vélos, prêt pour l'export",
    cap_bikes_wh: "Vélos dans notre entrepôt aux États-Unis",
    cap_bikes_load: "Chargement de vélos dans un conteneur",
    cap_bikes_trailer: "Un chargement de vélos, prêt à partir",
    cap_kia: "Voitures achetées aux États-Unis pour l'export",
    cap_corolla: "Voitures d'enchères, achetées et expédiées en l'état",
    ourwork_title: "Notre travail, en images",
    ourwork_text: "Top1 Energy achète, emballe et expédie depuis les États-Unis — vélos, voitures, panneaux solaires et bien plus. Voici notre travail, tel qu'il se fait.",
    usa_text: "Port Marché est une plateforme de Top1 Energy. Si vous avez besoin de quoi que ce soit des États-Unis — panneaux solaires, voitures, vêtements et chaussures d’occasion, vélos, articles ménagers ou équipements — Top1 Energy peut le trouver, l’acheter, l’emballer et l’expédier jusqu’à votre port. Contactez-nous sur WhatsApp au (929) 877-3979.",
    price_on_contact: "Prix sur demande", move_on: "Date",
    view_details: "Voir le détail", locked_title: "Détail réservé aux membres",
    locked_text: "Le détail complet — contenu complet, tous les coûts et le contact du vendeur — est réservé aux membres Port Marché. Créez un compte gratuit, puis devenez membre pour tout voir et contacter les vendeurs.",
    free_year_line: "Première année GRATUITE — puis 1 $ tous les 6 mois",
    become_member: "Devenir membre — 1 $ / 6 mois", create_account: "Créer un compte gratuit",
    member_active: "Membre actif", member_until: "Accès complet jusqu'au", member_free: "Abonnement gratuit (première année)",
    member_none: "Pas d'abonnement actif : vous voyez les annonces en aperçu seulement.",
    pay_not_ready: "Le paiement en ligne est en cours d'installation. Pour activer maintenant, contactez Top1 Energy :",
    members_contact: "Contact réservé aux membres",
    featured: "À la une", sell_fast: "Vente rapide", sell_faster: "Vendre plus vite — 2 $",
    sell_fast_text: "Badge Vente rapide et meilleure place sur la plateforme — et nous diffusons votre marchandise auprès de nos acheteurs et nous vous aidons nous-mêmes à trouver un acheteur.",
    promote: "Mettre à la une — 1 an", launch_promo: "Promotion de lancement",
    promote_text: "Votre annonce reste en haut de la liste pendant 1 an, avec le badge À la une.",
    regular_price: "Prix normal", boosted_active: "Boost Vente rapide actif", featured_active: "À la une actif",
    leave_feedback: "Laisser un avis", deal_question: "Vous avez conclu une affaire avec cette personne ? Dites-le aux autres :",
    rating: "Note", comment_ph: "Court commentaire (le vendeur était-il sérieux ? l'acheteur a-t-il payé ?)",
    send_feedback: "Envoyer l'avis", feedback_sent: "Merci ! Avis enregistré.", feedback_received: "Avis reçus",
    no_feedback: "Pas encore d'avis.", feedback: "Avis", reviews: "avis",
    service_title: "Service Recherche d'acheteurs — 15 $ / 6 mois",
    service_text: "Pendant 6 mois, nous cherchons activement des acheteurs pour tout ce que vous publiez, nous vous envoyons les nouvelles et opportunités qui correspondent à vos marchandises, et nous prenons de vos nouvelles pour savoir ce qu'il vous faut.",
    service_cta: "Activer le service — 15 $ / 6 mois", service_active: "Service Recherche d'acheteurs actif", service_until: "Actif jusqu'au",
    profile_title: "Mon activité", business_type_q: "Quel type de commerce faites-vous ?", needs_q: "De quoi avez-vous besoin ?",
    save_profile: "Enregistrer", profile_saved: "Profil enregistré.",
    load_lot: "Petit lot au port (quelques articles)",
    lot_hint: "Petit lot : même quelques articles qui se trouvent au port peuvent être publiés pour qu'un acheteur vienne les acheter — marchandises en gros et internationales, pas du stock de magasin. Si la marchandise est déjà au port, mettez la date d'aujourd'hui comme date d'arrivée.",
    company_name: "Nom de l'entreprise (si vous en avez une)", location: "Votre localisation (ville / région, pays)", address: "Adresse exacte",
    address_privacy: "Votre adresse exacte n'est vue QUE par le propriétaire de Port Marché. Elle n'apparaît jamais sur vos annonces ni pour les autres utilisateurs — ils voient votre nom, votre localisation générale, et votre numéro WhatsApp quand vous faites affaire ensemble.",
    photos: "Photos en direct de la marchandise (touchez pour prendre, jusqu'à 8)", video: "Vidéo en direct de la marchandise (optionnel, 10 Mo max)",
    live_rule: "RÈGLE DES PHOTOS EN DIRECT : vos photos et votre vidéo doivent être prises en direct, maintenant, devant la marchandise telle qu'elle se trouve dans le conteneur ou au port. Pas d'anciennes photos, pas de photos téléchargées.",
    live_attest: "Je confirme que ces images ont été prises en direct, devant la marchandise.",
    err_location: "Entrez votre localisation (ville / région, pays).", err_address: "Entrez votre adresse exacte (vue seulement par le propriétaire).",
    err_media_size: "Fichier trop lourd : photos 2 Mo max, vidéo 10 Mo max.", err_media_type: "Ce fichier n'est pas accepté. Prenez la photo ou la vidéo en direct avec l'appareil.",
    err_media_limit: "Maximum 8 photos et 1 vidéo par annonce.", uploading: "Envoi des images…",
    sellforyou_title: "Nous vendons pour vous — 20 %",
    sellforyou_text: "Vous ne trouvez pas d'acheteur ? Demandez à Port Marché de vendre le conteneur pour vous : nous le vendons, nous gardons 20 % du prix de vente, et vous recevez 80 %. Seulement avec votre accord.",
    sellforyou_cta: "Vendez-le pour moi — 20 %", sellforyou_badge: "Vendu par Port Marché pour le vendeur",
    sellforyou_active: "Demande reçue : Port Marché vend ce conteneur pour vous (20 %). Confirmez aussi sur WhatsApp.",
    cargo_lot: "Petit lot"
  },
  en: {
    hero_title: "Containers en route to ports around the world, for sale before arrival.",
    hero_sub: "Based in West Africa, open to the whole world. List your container 10 to 15 days before it reaches port. Buyers see the contents, weight, freight and price, and contact you on WhatsApp.",
    other_port: "Another port (anywhere in the world)", port_name: "Port name", country: "Country",
    ports_base_intro: "West Africa is our base — the home ports of Port Marché, with their official sites.",
    ports_world: "Port Marché is open to the whole world: sellers can post containers heading to any port on earth — choose \"Another port\" when posting.",
    post_container: "Post a container", see_listings: "See listings",
    stat_active: "active listings", stat_soon: "arriving within 15 days", stat_ports: "ports",
    tab_market: "Listings", tab_auctions: "Port auctions", tab_delivery: "Delivery", tab_news: "Port News", tab_ports: "Ports", tab_account: "My account",
    search_ph: "Search: panels, cars, rice…", all_ports: "All ports", all_cats: "All categories", all_dates: "All dates",
    within10: "Within 10 days", within15: "Within 15 days", within30: "Within 30 days", my_listings: "My listings",
    no_listings: "No listings yet. Be the first to post a container.",
    auctions_intro: "Containers and goods put up for auction by the ports themselves. Port Marché only shows them — the sale happens with the port.",
    no_auctions: "No port auctions right now.",
    delivery_intro: "Delivery between users: transporters offer their routes, buyers and sellers request a delivery. You arrange and pay each other directly — Port Marché only connects you.",
    d_all: "Offers and requests", d_offers: "Delivery offers", d_requests: "Delivery requests", d_post: "Post a delivery",
    no_deliveries: "No delivery posts yet.",
    news_intro: "News and updates from the ports themselves — schedules, works, auctions and announcements.",
    no_news: "No port news yet.", source: "Source",
    login: "Log in", signup: "Create a free account", signup_btn: "Sign up free", logout: "Log out",
    phone: "WhatsApp number (with country code)", password: "Password",
    full_name: "Full name (first and last name)", business_since: "Year your business started",
    info_rule: "Real information only: your full name and your full WhatsApp number with country code, so other users can make agreements with you.",
    my_posts: "Everything I posted", my_empty: "Nothing posted yet from this account or this phone.",
    is_auction: "This is a port auction (the port sells it)", title: "Title", category: "Category", port: "Destination port",
    load_type: "Load type", load_whole: "Whole container", load_half: "Half container", load_other: "Other load (cars, mixed cargo…)",
    contents: "Contents", weight: "Weight", freight: "Freight", price: "Price", arrival: "Arrival date",
    publish_free: "Publish — it's free",
    d_kind: "Type", d_offer: "I offer delivery (transporter / driver)", d_request: "I need a delivery",
    from: "From", to: "To", vehicle: "Vehicle / capacity", cargo: "What must be moved",
    veh_truck: "Truck", veh_whole: "Whole container move", veh_half: "Half load", veh_car: "Car carrier", veh_other: "Other",
    cargo_cars: "Cars", cargo_other: "Other cargo", details: "Details", date: "Date", contact_price: "Contact me for the price",
    contact_wa: "Contact on WhatsApp", remove: "Remove", official_site: "Official port website",
    seller: "Seller", by_port: "Auction by the port of", arrives_in: "Arrives in", days: "days", arrived: "Arrived", today: "Today",
    wa_listing: "Hello, I am interested in your listing on Port Marché: ", wa_delivery_offer: "Hello, I am interested in your delivery offer on Port Marché: ",
    wa_delivery_request: "Hello, I can help with your delivery request on Port Marché: ",
    err_name: "Enter your full name (first + last name, no nicknames).",
    err_phone: "Enter the full WhatsApp number with country code (e.g. +221…).",
    err_fields: "Please check the form fields.", err_password: "Password: 6 characters minimum.",
    err_year: "Enter the year your business started (e.g. 2015).", err_exists: "An account already exists with this number.",
    err_login: "Wrong number or password.", err_generic: "Something went wrong. Please try again.",
    published: "Published!", removed: "Removed.", welcome: "Welcome", logged_out: "You are logged out.",
    trust: "Trust level", in_business_since: "In business since", posts_on_platform: "posts on the platform",
    level_Member: "Member", level_Silver: "Silver", level_Gold: "Gold", level_Platinum: "Platinum",
    foot_line: "Port Marché is a Top1 Energy service — Buy. Pack. Ship. Deliver.",
    usa_title: "Need something from the USA?",
    cap_container: "Loading solar panels into a container, ready for export",
    cap_shoes: "Used shoes, paired and ready for export",
    cap_bikes_yard: "Bicycle stock, ready for export",
    cap_bikes_wh: "Bicycles at our US warehouse",
    cap_bikes_load: "Loading bicycles into a container",
    cap_bikes_trailer: "A trailer load of bicycles, ready to go",
    cap_kia: "Cars bought in the USA for export",
    cap_corolla: "Auction cars, bought and shipped as they are",
    ourwork_title: "Our work, in pictures",
    ourwork_text: "Top1 Energy buys, packs and ships from the USA — bicycles, cars, solar panels and more. This is our work, as it happens.",
    usa_text: "Port Marché is a Top1 Energy platform. If you need anything from the USA — solar panels, cars, used clothing and shoes, bicycles, household goods, or equipment — Top1 Energy can find it, buy it, pack it, and ship it to your port. Contact us on WhatsApp at (929) 877-3979.",
    price_on_contact: "Contact for price", move_on: "Date",
    view_details: "View details", locked_title: "Full details are for members",
    locked_text: "The full detail — complete contents, the full cost breakdown and the seller's contact — is for Port Marché members. Create a free account, then become a member to see everything and contact sellers.",
    free_year_line: "First year FREE — then $1 every 6 months",
    become_member: "Become a member — $1 / 6 months", create_account: "Create a free account",
    member_active: "Active member", member_until: "Full access until", member_free: "Free membership (first year)",
    member_none: "No active membership: you see listings as teasers only.",
    pay_not_ready: "Online payment is being set up. To activate now, contact Top1 Energy:",
    members_contact: "Contact for members only",
    featured: "Featured", sell_fast: "Sell Fast", sell_faster: "Sell faster — $2",
    sell_fast_text: "Sell Fast badge and better placement on the platform — and we spread your load to our buyers and help you find a buyer ourselves.",
    promote: "Feature this listing — 1 year", launch_promo: "Launch promotion",
    promote_text: "Your listing stays at the top of the list for 1 year, with the Featured badge.",
    regular_price: "Regular price", boosted_active: "Sell Fast boost active", featured_active: "Featured active",
    leave_feedback: "Leave feedback", deal_question: "Did you complete a deal with this person? Tell the others:",
    rating: "Rating", comment_ph: "Short comment (was the seller serious? did the buyer pay?)",
    send_feedback: "Send feedback", feedback_sent: "Thank you! Feedback saved.", feedback_received: "Feedback received",
    no_feedback: "No feedback yet.", feedback: "Feedback", reviews: "reviews",
    service_title: "Buyer-Finding Service — $15 / 6 months",
    service_text: "For 6 months, we actively hunt buyers for everything you post, send you news and opportunities that match your goods, and check in with you on what you need.",
    service_cta: "Activate the service — $15 / 6 months", service_active: "Buyer-Finding Service active", service_until: "Active until",
    profile_title: "My business", business_type_q: "What kind of business do you do?", needs_q: "What do you need?",
    save_profile: "Save", profile_saved: "Profile saved.",
    load_lot: "Small lot at the port (a few items)",
    lot_hint: "Small lot: even a couple of items sitting at the port can be listed for a buyer to come and buy — wholesale and international goods, not store stock. If the goods are already at the port, put today's date as the arrival date.",
    company_name: "Company name (if you have one)", location: "Your location (city / region, country)", address: "Exact address",
    address_privacy: "Your exact address is seen ONLY by the owner of Port Marché. It is never shown on your listings or to other users — they see your name, your general location, and your WhatsApp number when you do business together.",
    photos: "Live photos of the goods (tap to take, up to 8)", video: "Live video of the goods (optional, max 10 MB)",
    live_rule: "LIVE PICTURES RULE: your photos and video must be taken live, right now, in front of the goods as they sit in the container or at the port. No old photos, no downloaded photos.",
    live_attest: "I confirm these pictures were taken live, in front of the goods.",
    err_location: "Enter your location (city / region, country).", err_address: "Enter your exact address (seen only by the owner).",
    err_media_size: "File too large: photos max 2 MB, video max 10 MB.", err_media_type: "That file is not accepted. Take the photo or video live with the camera.",
    err_media_limit: "Maximum 8 photos and 1 video per listing.", uploading: "Uploading pictures…",
    sellforyou_title: "Sell-for-You — 20%",
    sellforyou_text: "Can't find a buyer? Ask Port Marché to sell the container for you: we sell it, we keep 20% of the sale price, and you receive 80%. Only with your agreement.",
    sellforyou_cta: "Sell it for me — 20%", sellforyou_badge: "Sold by Port Marché for the seller",
    sellforyou_active: "Request received: Port Marché is selling this container for you (20%). Please also confirm on WhatsApp.",
    cargo_lot: "Small lot"
  }
};
const CATS = { 'Solar panels': ['Panneaux solaires', 'Solar panels'], 'Cars': ['Voitures', 'Cars'], 'Furniture': ['Meubles', 'Furniture'], 'Appliances': ['Électroménager', 'Appliances'], 'Clothing / shoes': ['Vêtements / chaussures', 'Clothing / shoes'], 'Food': ['Alimentation', 'Food'], 'Building materials': ['Matériaux de construction', 'Building materials'], 'Auto parts': ['Pièces auto', 'Auto parts'], 'Mixed / misc': ['Mixte / divers', 'Mixed / misc'] };
const LOADS = { whole: 'load_whole', half: 'load_half', other: 'load_other', lot: 'load_lot' };

let lang = localStorage.getItem('pm_lang') || 'fr';
let META = { ports: [], categories: [] };
let ME = null;
if (!localStorage.getItem('pm_token')) localStorage.setItem('pm_token', 'g_' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const posterToken = () => localStorage.getItem('pm_token');
const t = k => (I18N[lang] && I18N[lang][k]) || I18N.fr[k] || k;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const waLink = (phone, msg) => 'https://wa.me/' + String(phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
const levelBadge = lvl => lvl ? `<span class="badge level level-${lvl.toLowerCase()}">${esc(t('level_' + lvl))}</span>` : '';
const ratingLine = sr => (sr && sr.count) ? `<p class="meta rating">★ ${sr.avg} · ${sr.count} ${esc(t('reviews'))}</p>` : '';

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json', 'X-Poster-Token': posterToken(), ...(opts.headers || {}) }, ...opts });
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) throw Object.assign(new Error(data.error || 'error'), { code: data.error, status: res.status });
  return data;
}
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; setTimeout(() => el.hidden = true, 2600); }
function errText(e) {
  return { full_name: t('err_name'), phone: t('err_phone'), fields: t('err_fields'), password: t('err_password'), business_since: t('err_year'), exists: t('err_exists'), login: t('err_login'), location: t('err_location'), address: t('err_address'), media_size: t('err_media_size'), media_type: t('err_media_type'), media_limit: t('err_media_limit'), too_large: t('err_media_size') }[e.code] || t('err_generic');
}
function showFormError(form, e) { const el = form.querySelector('.form-error'); if (el) { el.textContent = errText(e); el.hidden = false; } else toast(errText(e)); }

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  /* Never overwrite the readable static fallback in index.html with a raw
   * key: if a translation is ever missing (e.g. a stale cached app.js
   * paired with newer HTML), keep the label already in the markup. */
  const has = k => (I18N[lang] && I18N[lang][k]) || I18N.fr[k];
  document.querySelectorAll('[data-i18n]').forEach(el => { if (has(el.dataset.i18n)) el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { if (has(el.dataset.i18nPh)) el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { if (has(el.dataset.i18nAlt)) el.alt = t(el.dataset.i18nAlt); });
  document.querySelectorAll('.policy').forEach(el => { el.textContent = POLICY[lang]; });
  $('#lang-fr').classList.toggle('active', lang === 'fr');
  $('#lang-en').classList.toggle('active', lang === 'en');
  fillSelects(); refreshAll();
}
$('#lang-fr').onclick = () => { lang = 'fr'; localStorage.setItem('pm_lang', 'fr'); applyLang(); };
$('#lang-en').onclick = () => { lang = 'en'; localStorage.setItem('pm_lang', 'en'); applyLang(); };

/* ---------- selects ---------- */
/* Base ports first (West Africa = the base). Posting selects also get an
 * "Another port" choice (any port in the world, name + country typed in);
 * filter selects also get every non-base port that actually has posts. */
function portOptions(sel, includeAll, includeOther, usedKey) {
  const extras = (usedKey ? (META[usedKey] || []) : []).map(p => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
  sel.innerHTML = (includeAll ? `<option value="">${esc(t(includeAll))}</option>` : '') +
    META.ports.map(p => `<option value="${esc(p.city)}">${esc(p.city)} (${esc(p.cc)})</option>`).join('') + extras +
    (includeOther ? `<option value="__other__">${esc(t('other_port'))}</option>` : '');
}
function fillSelects() {
  const keep = id => { const el = $(id); return el ? el.value : ''; };
  const v1 = keep('#f-port'), v2 = keep('#f-cat'), v3 = keep('#d-from'), v4 = keep('#d-to');
  portOptions($('#f-port'), 'all_ports', false, 'used_ports'); $('#f-port').value = v1;
  $('#f-cat').innerHTML = `<option value="">${esc(t('all_cats'))}</option>` + META.categories.map(c => `<option value="${esc(c)}">${esc(CATS[c] ? CATS[c][lang === 'fr' ? 0 : 1] : c)}</option>`).join('');
  $('#f-cat').value = v2;
  portOptions($('#in-port'), false, true); portOptions($('#d-in-from'), false, true); portOptions($('#d-in-to'), false, true);
  portOptions($('#d-from'), 'from', false, 'used_ports'); $('#d-from').value = v3;
  portOptions($('#d-to'), 'to', false, 'used_ports'); $('#d-to').value = v4;
  $('#in-cat').innerHTML = META.categories.map(c => `<option value="${esc(c)}">${esc(CATS[c] ? CATS[c][lang === 'fr' ? 0 : 1] : c)}</option>`).join('');
  syncCustomPortFields();
}
/* "Another port" — reveal the name + country inputs and compose the
 * stored label 'City (Country)' on submit (the server validates it). */
function syncCustomPortFields() {
  [['#in-port', '.custom-port-fields'], ['#d-in-from', '.custom-from-fields'], ['#d-in-to', '.custom-to-fields']].forEach(([selId, boxSel]) => {
    const sel = $(selId), box = document.querySelector(boxSel);
    if (sel && box) box.hidden = sel.value !== '__other__';
  });
}
['#in-port', '#d-in-from', '#d-in-to'].forEach(id => { const el = $(id); if (el) el.addEventListener('change', syncCustomPortFields); });
function composePort(selVal, name, country) {
  if (selVal !== '__other__') return selVal;
  const n = String(name || '').trim(), c = String(country || '').trim();
  return (n && c) ? `${n} (${c})` : '';
}

/* ---------- tabs ---------- */
document.querySelectorAll('.tab').forEach(btn => btn.onclick = () => {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + btn.dataset.tab));
  if (btn.dataset.tab === 'account') loadAccount();
});
$('#cta-see').onclick = () => document.querySelector('[data-tab="market"]').click();
$('#cta-post').onclick = () => openModal('#modal-listing');
$('#cta-delivery').onclick = () => openModal('#modal-delivery');
function openModal(sel) { syncGuestFields(); $(sel).hidden = false; }
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.modal').hidden = true);
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.hidden = true; }));
function syncGuestFields() {
  document.querySelectorAll('.guest-fields').forEach(g => { g.style.display = ME ? 'none' : ''; });
}

/* ---------- cards ---------- */
const coverPhoto = r => (r.media || []).find(m => m.kind === 'photo');
function coverHTML(r) { const c = coverPhoto(r); return c ? `<img class="cover-img" src="${esc(c.url)}" alt="" loading="lazy">` : ''; }
function galleryHTML(r) {
  const media = r.media || [];
  if (!media.length) return '';
  return `<div class="gallery">` + media.map(m => m.kind === 'video'
    ? `<video controls preload="metadata" src="${esc(m.url)}"></video>`
    : `<a href="${esc(m.url)}" target="_blank" rel="noopener"><img src="${esc(m.url)}" alt="" loading="lazy"></a>`).join('') + `</div>`;
}
function daysBadge(r) {
  if (r.days_left > 0) return `<span class="badge days">J-${r.days_left} · ${esc(t('arrives_in'))} ${r.days_left} ${esc(t('days'))}</span>`;
  if (r.days_left === 0) return `<span class="badge days">${esc(t('today'))}</span>`;
  return `<span class="badge">${esc(t('arrived'))}</span>`;
}
function listingCard(r, isAuction) {
  const port = META.ports.find(p => p.city === r.port);
  if (isAuction) {
    return `<article class="item">
    ${coverHTML(r)}
    <div class="badges"><span class="badge auction">${esc(t('by_port'))} ${esc(r.port)}</span>${daysBadge(r)}<span class="badge">${esc(t(LOADS[r.load_type] || 'load_whole'))}</span><span class="badge">${esc(CATS[r.category] ? CATS[r.category][lang === 'fr' ? 0 : 1] : r.category)}</span></div>
    <h3>${esc(r.title)}</h3>
    ${galleryHTML(r)}
    ${r.contents ? `<p class="meta">${esc(r.contents)}</p>` : ''}
    <p class="meta"><b>${esc(r.port)}</b> · ${esc(t('arrival'))} : ${esc(r.arrival_date)}<br>
    ${r.weight ? `${esc(t('weight'))} : <b>${esc(r.weight)}</b> · ` : ''}${r.freight ? `${esc(t('freight'))} : <b>${esc(r.freight)}</b>` : ''}</p>
    ${r.price ? `<div class="price">${esc(r.price)}</div>` : ''}
    <p class="meta">${esc(t('seller'))} : <b>${esc(r.seller_name)}</b> ${levelBadge(r.seller_level)}</p>
    <div class="spacer"></div>
    <div class="card-actions">
      <a class="wa-btn" href="${waLink(r.seller_phone, t('wa_listing') + r.title)}" target="_blank" rel="noopener">${esc(t('contact_wa'))}</a>
      ${port ? `<a class="btn btn-outline-dark" href="${esc(port.url)}" target="_blank" rel="noopener">${esc(t('official_site'))}</a>` : ''}
      ${r.mine ? `<button class="remove-btn" data-remove-listing="${r.id}">${esc(t('remove'))}</button>` : ''}
    </div></article>`;
  }
  /* Seller listings are TEASERS in public: what it is, port, countdown, headline price.
     Full contents, cost breakdown and seller contact live in the detail view (members). */
  return `<article class="item">
    ${coverHTML(r)}
    <div class="badges">${r.featured ? `<span class="badge featured">${esc(t('featured'))}</span>` : ''}${r.boosted ? `<span class="badge sellfast">${esc(t('sell_fast'))}</span>` : ''}${r.sell_for_you ? `<span class="badge sellforyou">${esc(t('sellforyou_badge'))}</span>` : ''}${daysBadge(r)}<span class="badge">${esc(t(LOADS[r.load_type] || 'load_whole'))}</span><span class="badge">${esc(CATS[r.category] ? CATS[r.category][lang === 'fr' ? 0 : 1] : r.category)}</span>${levelBadge(r.seller_level)}</div>
    <h3>${esc(r.title)}</h3>
    <p class="meta"><b>${esc(r.port)}</b> · ${esc(t('arrival'))} : ${esc(r.arrival_date)}</p>
    ${ratingLine(r.seller_rating)}
    ${r.price ? `<div class="price">${esc(r.price)}</div>` : ''}
    <div class="spacer"></div>
    <div class="card-actions">
      <button class="btn btn-rust" data-view-listing="${r.id}">${esc(t('view_details'))}</button>
      ${r.mine ? `<button class="remove-btn" data-remove-listing="${r.id}">${esc(t('remove'))}</button>` : ''}
    </div></article>`;
}
function deliveryCard(r) {
  const isOffer = r.kind === 'offer';
  const what = isOffer ? r.vehicle_type : r.cargo_type;
  const locked = r.locked;
  return `<article class="item">
    <div class="badges"><span class="badge ${isOffer ? 'offer' : 'request'}">${esc(t(isOffer ? 'd_offers' : 'd_requests'))}</span>${levelBadge(r.poster_level)}</div>
    <h3>${esc(r.from_port)} → ${esc(r.to_port)}</h3>
    ${what ? `<p class="meta"><b>${esc(what)}</b></p>` : ''}
    ${!locked && r.details ? `<p class="meta">${esc(r.details)}</p>` : ''}
    ${r.move_date ? `<p class="meta">${esc(t('date'))} : <b>${esc(r.move_date)}</b></p>` : ''}
    ${r.price ? `<div class="price">${esc(r.price)}</div>` : ''}
    ${ratingLine(r.poster_rating)}
    ${!locked && r.name ? `<p class="meta"><b>${esc(r.name)}</b>${r.poster_company ? ' · ' + esc(r.poster_company) : ''}${r.poster_location ? '<br>' + esc(r.poster_location) : ''}</p>` : ''}
    <div class="spacer"></div>
    <div class="card-actions">
      ${locked
        ? `<button class="btn lock-btn" data-locked>${esc(t('members_contact'))}</button>`
        : `<a class="wa-btn" href="${waLink(r.phone, t(isOffer ? 'wa_delivery_offer' : 'wa_delivery_request') + r.from_port + ' → ' + r.to_port)}" target="_blank" rel="noopener">${esc(t('contact_wa'))}</a>`}
      ${!locked && r.poster_user_id ? `<button class="btn btn-outline-dark" data-feedback-user="${r.poster_user_id}" data-feedback-name="${esc(r.name || '')}">${esc(t('leave_feedback'))}</button>` : ''}
      ${r.mine ? `<button class="remove-btn" data-remove-delivery="${r.id}">${esc(t('remove'))}</button>` : ''}
    </div></article>`;
}
function newsCard(n) {
  return `<article class="item">
    <div class="badges"><span class="badge">${esc(n.port)}</span><span class="badge">${esc(n.news_date)}</span></div>
    <h3>${esc(n.title)}</h3>
    ${n.text ? `<p class="meta">${esc(n.text)}</p>` : ''}
    <div class="spacer"></div>
    ${n.source_url ? `<div class="card-actions"><a class="btn btn-outline-dark" href="${esc(n.source_url)}" target="_blank" rel="noopener">${esc(t('source'))} — ${esc(t('official_site'))}</a></div>` : ''}
  </article>`;
}

/* ---------- loading ---------- */
async function loadStats() {
  try { const s = await api('/api/stats'); $('#stat-active').textContent = s.active; $('#stat-soon').textContent = s.arriving15; $('#stat-ports').textContent = s.ports; } catch {}
}
async function loadListings() {
  const params = new URLSearchParams({ kind: 'container', q: $('#f-q').value, port: $('#f-port').value, category: $('#f-cat').value, arrival: $('#f-arr').value });
  const { listings } = await api('/api/listings?' + params);
  let rows = listings;
  if ($('#f-mine').checked) rows = rows.filter(r => r.mine);
  $('#listings').innerHTML = rows.map(r => listingCard(r, false)).join('');
  $('#listings-empty').hidden = rows.length > 0;
}
async function loadAuctions() {
  const { listings } = await api('/api/listings?kind=auction');
  $('#auctions').innerHTML = listings.map(r => listingCard(r, true)).join('');
  $('#auctions-empty').hidden = listings.length > 0;
}
async function loadDeliveries() {
  const params = new URLSearchParams({ kind: $('#d-kind').value, from: $('#d-from').value, to: $('#d-to').value });
  const { deliveries } = await api('/api/deliveries?' + params);
  $('#deliveries').innerHTML = deliveries.map(deliveryCard).join('');
  $('#deliveries-empty').hidden = deliveries.length > 0;
}
async function loadNews() {
  const { news } = await api('/api/news');
  $('#news').innerHTML = news.map(newsCard).join('');
  $('#news-empty').hidden = news.length > 0;
}
function loadPorts() {
  $('#ports').innerHTML = META.ports.map(p => `<article class="item port-card">
    <h3>${esc(p.city)} (${esc(p.cc)})</h3>
    <p class="meta">${esc(p.authority)}</p>
    <div class="spacer"></div>
    <div class="card-actions"><a class="btn btn-outline-dark" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(t('official_site'))}</a></div>
  </article>`).join('');
}
async function refreshAll() { try { META = await api('/api/meta'); fillSelects(); } catch {} loadStats(); loadListings(); loadAuctions(); loadDeliveries(); loadNews(); loadPorts(); }
['#f-q', '#f-port', '#f-cat', '#f-arr', '#f-mine'].forEach(s => $(s).addEventListener('change', loadListings));
$('#f-q').addEventListener('input', () => loadListings());
['#d-kind', '#d-from', '#d-to'].forEach(s => $(s).addEventListener('change', loadDeliveries));

/* remove buttons (event delegation) */
document.addEventListener('click', async e => {
  const l = e.target.closest('[data-remove-listing]');
  const d = e.target.closest('[data-remove-delivery]');
  try {
    if (l) { await api('/api/listings/' + l.dataset.removeListing, { method: 'DELETE' }); toast(t('removed')); refreshAll(); loadAccount(); }
    if (d) { await api('/api/deliveries/' + d.dataset.removeDelivery, { method: 'DELETE' }); toast(t('removed')); refreshAll(); loadAccount(); }
  } catch (err) { toast(errText(err)); }
});

/* ---------- detail view + membership paywall ---------- */
function memberPromptHTML() {
  return `<h3>${esc(t('locked_title'))}</h3>
  <p>${esc(t('locked_text'))}</p>
  <p class="free-line">${esc(t('free_year_line'))}</p>
  ${ME
    ? `<button class="btn btn-rust" id="btn-member">${esc(t('become_member'))}</button>
       <p class="small muted" id="member-msg"></p>`
    : `<button class="btn btn-rust" id="btn-go-signup">${esc(t('create_account'))}</button>`}
  <p class="policy small">${esc(POLICY[lang])}</p>`;
}
function wireMemberPrompt() {
  const s = $('#btn-go-signup');
  if (s) s.onclick = () => { $('#modal-detail').hidden = true; document.querySelector('[data-tab="account"]').click(); };
  const m = $('#btn-member');
  if (m) m.onclick = async () => {
    try {
      await api('/api/membership/checkout', { method: 'POST', body: '{}' });
    } catch (e) {
      if (e.code === 'payments_not_configured') {
        $('#member-msg').innerHTML = `${esc(t('pay_not_ready'))} <a href="${waLink('19298773979', 'Port Marché membership $5/year')}" target="_blank" rel="noopener">WhatsApp Top1 Energy (929) 877-3979</a>`;
      } else toast(errText(e));
    }
  };
}
function feedbackFormHTML(userId, listingId) {
  return `<div class="promo-box">
    <h4>${esc(t('leave_feedback'))}</h4>
    <p class="small">${esc(t('deal_question'))}</p>
    <form id="form-feedback" class="stack">
      <label><span>${esc(t('rating'))}</span>
        <select name="rating"><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3">★★★</option><option value="2">★★</option><option value="1">★</option></select></label>
      <label><span>${esc(t('feedback'))}</span><textarea name="comment" rows="2" maxlength="500" placeholder="${esc(t('comment_ph'))}"></textarea></label>
      <button class="btn btn-rust" type="submit">${esc(t('send_feedback'))}</button>
      <p class="form-error" hidden></p>
    </form></div>`;
}
function wireFeedbackForm(userId, listingId) {
  const form = $('#form-feedback');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = formData(form);
    try {
      await api('/api/feedback', { method: 'POST', body: JSON.stringify({ target_user_id: userId, rating: Number(b.rating), comment: b.comment, listing_id: listingId || null }) });
      toast(t('feedback_sent')); $('#modal-detail').hidden = true; refreshAll();
    } catch (err) { showFormError(form, err); }
  });
}
async function feedbackListHTML(userId) {
  try {
    const { summary, feedback } = await api('/api/users/' + userId + '/feedback');
    if (!summary.count) return `<p class="small muted">${esc(t('no_feedback'))}</p>`;
    return `<p class="rating">★ ${summary.avg} · ${summary.count} ${esc(t('reviews'))}</p>` +
      feedback.slice(0, 5).map(f => `<p class="small feedback-item">★ ${f.rating} — ${esc(f.comment || '')} <span class="muted">(${esc(f.author_name)})</span></p>`).join('');
  } catch { return ''; }
}
async function openFeedback(userId, name) {
  const box = $('#detail-body');
  $('#modal-detail').hidden = false;
  box.innerHTML = `<h3>${esc(name || '')}</h3><div id="fb-list">${await feedbackListHTML(userId)}</div>` +
    (ME && ME.id !== userId ? feedbackFormHTML(userId, null) : (ME ? '' : `<p class="small muted">${esc(t('locked_text'))}</p>`));
  wireFeedbackForm(userId, null);
}
async function openDetail(id) {
  const box = $('#detail-body');
  $('#modal-detail').hidden = false;
  box.innerHTML = '<p class="muted">…</p>';
  try {
    const { listing: r } = await api('/api/listings/' + id);
    let extra = '';
    if (r.mine && r.kind !== 'auction') {
      extra = `<div class="promo-box">
        <h4>${esc(t('promote'))}</h4>
        <p class="small">${esc(t('promote_text'))}</p>
        <p class="promo-price"><s>$15/year</s> <b>$5/year</b> <span class="badge featured">${esc(t('launch_promo'))}</span></p>
        ${r.featured ? `<p class="small ok">${esc(t('featured_active'))}</p>` : `<button class="btn btn-rust" id="btn-promote">${esc(t('promote'))} — $5</button>`}
        <p class="small muted" id="promo-msg"></p></div>
      <div class="promo-box">
        <h4>${esc(t('sell_faster'))}</h4>
        <p class="small">${esc(t('sell_fast_text'))}</p>
        ${r.boosted ? `<p class="small ok">${esc(t('boosted_active'))}</p>` : `<button class="btn btn-rust" id="btn-boost">${esc(t('sell_faster'))}</button>`}
        <p class="small muted" id="boost-msg"></p></div>
      <div class="promo-box">
        <h4>${esc(t('service_title'))}</h4>
        <p class="small">${esc(t('service_text'))}</p>
        ${(ME && ME.service && ME.service.active) ? `<p class="small ok">${esc(t('service_active'))}</p>` : `<button class="btn btn-outline-dark" id="btn-service-go">${esc(t('service_cta'))}</button>`}
      </div>
      <div class="promo-box">
        <h4>${esc(t('sellforyou_title'))}</h4>
        <p class="small">${esc(t('sellforyou_text'))}</p>
        ${r.sell_for_you ? `<p class="small ok">${esc(t('sellforyou_active'))}</p>` : `<button class="btn btn-rust" id="btn-sellforyou">${esc(t('sellforyou_cta'))}</button>`}
        <p class="small muted" id="sfy-msg"></p>
      </div>`;
    }
    box.innerHTML = `<h3>${esc(r.title)}</h3>
      <div class="badges">${r.featured ? `<span class="badge featured">${esc(t('featured'))}</span>` : ''}${r.boosted ? `<span class="badge sellfast">${esc(t('sell_fast'))}</span>` : ''}${daysBadge(r)}<span class="badge">${esc(t(LOADS[r.load_type] || 'load_whole'))}</span><span class="badge">${esc(CATS[r.category] ? CATS[r.category][lang === 'fr' ? 0 : 1] : r.category)}</span>${levelBadge(r.seller_level)}</div>
      <p class="meta"><b>${esc(r.port)}</b> · ${esc(t('arrival'))} : ${esc(r.arrival_date)}</p>
      ${galleryHTML(r)}
      ${r.contents ? `<p><b>${esc(t('contents'))}</b><br>${esc(r.contents)}</p>` : ''}
      <p class="meta">${r.weight ? `${esc(t('weight'))} : <b>${esc(r.weight)}</b><br>` : ''}${r.freight ? `${esc(t('freight'))} : <b>${esc(r.freight)}</b>` : ''}</p>
      ${r.price ? `<div class="price">${esc(r.price)}</div>` : ''}
      <p class="meta">${esc(t('seller'))} : <b>${esc(r.seller_name)}</b>${r.seller_company ? ' · ' + esc(r.seller_company) : ''}${r.seller_location ? '<br>' + esc(r.seller_location) : ''}</p>
      ${r.sell_for_you && !r.mine ? `<p><span class="badge sellforyou">${esc(t('sellforyou_badge'))}</span></p>` : ''}
      ${ratingLine(r.seller_rating)}
      <div class="card-actions"><a class="wa-btn" href="${waLink(r.seller_phone, t('wa_listing') + r.title)}" target="_blank" rel="noopener">${esc(t('contact_wa'))}</a></div>
      ${extra}
      <div id="fb-zone"></div>`;
    const bp = $('#btn-promote');
    if (bp) bp.onclick = async () => {
      try { await api('/api/listings/' + r.id + '/promote', { method: 'POST', body: '{}' }); }
      catch (e) { if (e.code === 'payments_not_configured') $('#promo-msg').innerHTML = `${esc(t('pay_not_ready'))} <a href="${waLink('19298773979', 'Port Marché promotion $5 — listing #' + r.id)}" target="_blank" rel="noopener">WhatsApp Top1 Energy</a>`; else toast(errText(e)); }
    };
    const sfy = $('#btn-sellforyou');
    if (sfy) sfy.onclick = async () => {
      try {
        await api('/api/listings/' + r.id + '/sell-for-you', { method: 'POST', body: '{}' });
        sfy.outerHTML = `<p class="small ok">${esc(t('sellforyou_active'))}</p>`;
        $('#sfy-msg').innerHTML = `<a href="${waLink('19298773979', 'Port Marché Sell-for-You 20% — listing #' + r.id + ' : ' + r.title)}" target="_blank" rel="noopener">WhatsApp Top1 Energy (929) 877-3979</a>`;
        refreshAll();
      } catch (e) { toast(errText(e)); }
    };
    const sg = $('#btn-service-go');
    if (sg) sg.onclick = () => { $('#modal-detail').hidden = true; document.querySelector('[data-tab="account"]').click(); };
    const bb = $('#btn-boost');
    if (bb) bb.onclick = async () => {
      try { await api('/api/listings/' + r.id + '/boost', { method: 'POST', body: '{}' }); }
      catch (e) { if (e.code === 'payments_not_configured') $('#boost-msg').innerHTML = `${esc(t('pay_not_ready'))} <a href="${waLink('19298773979', 'Port Marché Sell Fast $2 — listing #' + r.id)}" target="_blank" rel="noopener">WhatsApp Top1 Energy</a>`; else toast(errText(e)); }
    };
    if (r.seller_user_id) {
      const zone = $('#fb-zone');
      zone.innerHTML = `<h4>${esc(t('feedback_received'))}</h4><div id="fb-list">${await feedbackListHTML(r.seller_user_id)}</div>` +
        (ME && ME.id !== r.seller_user_id ? feedbackFormHTML(r.seller_user_id, r.id) : '');
      wireFeedbackForm(r.seller_user_id, r.id);
    }
  } catch (e) {
    if (e.code === 'membership_required') { box.innerHTML = memberPromptHTML(); wireMemberPrompt(); }
    else box.innerHTML = '<p>' + esc(errText(e)) + '</p>';
  }
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-view-listing]');
  if (v) openDetail(v.dataset.viewListing);
  const f = e.target.closest('[data-feedback-user]');
  if (f) openFeedback(Number(f.dataset.feedbackUser), f.dataset.feedbackName);
  if (e.target.closest('[data-locked]')) { $('#detail-body').innerHTML = memberPromptHTML(); $('#modal-detail').hidden = false; wireMemberPrompt(); }
});

/* ---------- posting ---------- */
function formData(form) { return Object.fromEntries(new FormData(form).entries()); }
/* LIVE PICTURES: the file inputs open the camera (capture="environment").
 * Each tap adds one live photo, so sellers can take several in a row in
 * front of the goods. Photos are downscaled in the browser before upload. */
let pendingPhotos = [];   // data URLs
let pendingVideo = null;  // data URL
function renderThumbs() {
  $('#photo-thumbs').innerHTML = pendingPhotos.map((src, i) =>
    `<span class="thumb"><img src="${src}" alt=""><button type="button" class="thumb-x" data-thumb-remove="${i}">×</button></span>`).join('');
  $('#video-name').textContent = pendingVideo ? '✓ ' + t('video') : '';
}
document.addEventListener('click', e => {
  const x = e.target.closest('[data-thumb-remove]');
  if (x) { pendingPhotos.splice(Number(x.dataset.thumbRemove), 1); renderThumbs(); }
});
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const rd = new FileReader();
    rd.onload = () => resolve(rd.result);
    rd.onerror = reject;
    rd.readAsDataURL(file);
  });
}
async function photoToDataURL(file) {
  const raw = await readAsDataURL(file);
  try {
    const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = raw; });
    const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
    if (scale === 1 && raw.length < 1.4e6) return raw;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch { return raw; }
}
$('#in-photos').addEventListener('change', async e => {
  for (const file of e.target.files) {
    if (pendingPhotos.length >= 8) { toast(t('err_media_limit')); break; }
    if (!file.type.startsWith('image/')) { toast(t('err_media_type')); continue; }
    const url = await photoToDataURL(file);
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(url)) { toast(t('err_media_type')); continue; }
    if (url.length > 2.8e6) { toast(t('err_media_size')); continue; }
    pendingPhotos.push(url);
  }
  e.target.value = '';
  renderThumbs();
});
$('#in-video').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('video/')) { toast(t('err_media_type')); return; }
  if (file.size > 10e6) { toast(t('err_media_size')); return; }
  pendingVideo = await readAsDataURL(file);
  if (!/^data:video\/(mp4|webm|quicktime);base64,/.test(pendingVideo)) { pendingVideo = null; toast(t('err_media_type')); return; }
  renderThumbs();
});
$('#form-listing').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, b = formData(form);
  b.kind = b.is_auction ? 'auction' : 'container';
  b.port = composePort(b.port, b.port_custom_name, b.port_custom_country);
  b.live_attested = !!b.live_attested;
  delete b.port_custom_name; delete b.port_custom_country; delete b.is_auction;
  try {
    const { id } = await api('/api/listings', { method: 'POST', body: JSON.stringify(b) });
    const media = [...pendingPhotos, ...(pendingVideo ? [pendingVideo] : [])];
    if (media.length) toast(t('uploading'));
    for (const data_url of media) {
      await api('/api/listings/' + id + '/media', { method: 'POST', body: JSON.stringify({ data_url }) });
    }
    pendingPhotos = []; pendingVideo = null; renderThumbs();
    form.reset(); $('#modal-listing').hidden = true; toast(t('published')); refreshAll();
  } catch (err) { showFormError(form, err); }
});
$('#d-kind-sel').addEventListener('change', e => {
  const offer = e.target.value === 'offer';
  document.querySelector('.only-offer').hidden = !offer;
  document.querySelector('.only-request').hidden = offer;
});
$('#form-delivery').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, b = formData(form);
  if ($('#d-contact-price').checked) b.price = t('price_on_contact');
  b.from_port = composePort(b.from_port, b.from_custom_name, b.from_custom_country);
  b.to_port = composePort(b.to_port, b.to_custom_name, b.to_custom_country);
  delete b.from_custom_name; delete b.from_custom_country; delete b.to_custom_name; delete b.to_custom_country;
  try {
    await api('/api/deliveries', { method: 'POST', body: JSON.stringify(b) });
    form.reset(); $('#modal-delivery').hidden = true; toast(t('published')); refreshAll();
  } catch (err) { showFormError(form, err); }
});

/* ---------- account ---------- */
async function loadAccount() {
  try {
    const data = await api('/api/my');
    ME = data.user;
    $('#auth-box').hidden = !!ME;
    $('#account-box').hidden = !ME;
    syncGuestFields();
    if (ME) {
      $('#acc-name').textContent = ME.full_name;
      $('#acc-company').textContent = [ME.company_name, ME.location].filter(Boolean).join(' · ');
      $('#acc-phone').textContent = ME.phone;
      const tr = ME.trust;
      $('#acc-trust').innerHTML = tr ? `${levelBadge(tr.level)} <span class="small muted">${esc(t('trust'))}${tr.since ? ' · ' + esc(t('in_business_since')) + ' ' + tr.since : ''} · ${tr.activity} ${esc(t('posts_on_platform'))}</span>` : '';
      $('#acc-member').innerHTML = ME.member
        ? `<span class="badge level level-gold">${esc(t('member_active'))}</span> <span class="small muted">${ME.free ? esc(t('member_free')) + ' · ' : ''}${esc(t('member_until'))} ${esc(String((ME.free ? ME.free_until : ME.membership_until) || '').slice(0, 10))}</span>`
        : `<span class="small muted">${esc(t('member_none'))}</span> <button class="btn btn-rust" id="btn-member-acc">${esc(t('become_member'))}</button> <span class="small muted" id="member-msg-acc"></span>`;
      const svc = $('#acc-service');
      if (svc) {
        svc.innerHTML = ME.service && ME.service.active
          ? `<h3>${esc(t('service_title'))}</h3><p><span class="badge level level-platinum">${esc(t('service_active'))}</span> <span class="small muted">${esc(t('service_until'))} ${esc(String(ME.service.until || '').slice(0, 10))}</span></p><p class="small">${esc(t('service_text'))}</p>`
          : `<h3>${esc(t('service_title'))}</h3><p class="small">${esc(t('service_text'))}</p><button class="btn btn-rust" id="btn-service">${esc(t('service_cta'))}</button> <span class="small muted" id="service-msg"></span>`;
        svc.innerHTML += `<div class="promo-box"><h4>${esc(t('sellforyou_title'))}</h4><p class="small">${esc(t('sellforyou_text'))}</p><a class="wa-btn" href="${waLink('19298773979', 'Port Marché Sell-for-You 20% — please sell my container for me')}" target="_blank" rel="noopener">${esc(t('sellforyou_cta'))}</a></div>`;
        const sb = $('#btn-service');
        if (sb) sb.onclick = async () => {
          try { await api('/api/service/checkout', { method: 'POST', body: '{}' }); }
          catch (e) { if (e.code === 'payments_not_configured') $('#service-msg').innerHTML = `${esc(t('pay_not_ready'))} <a href="${waLink('19298773979', 'Port Marché Buyer-Finding Service $15 / 6 months')}" target="_blank" rel="noopener">WhatsApp Top1 Energy</a>`; else toast(errText(e)); }
        };
      }
      const pf = $('#form-profile');
      if (pf) {
        pf.company_name.value = ME.company_name || '';
        pf.location.value = ME.location || '';
        pf.address.value = ME.address || '';
        if (ME.service) { pf.business_type.value = ME.service.business_type || ''; pf.needs.value = ME.service.needs || ''; }
      }
      const fbZone = $('#my-feedback');
      if (fbZone) {
        const s = data.feedback_summary;
        fbZone.innerHTML = (s && s.count)
          ? `<p class="rating">★ ${s.avg} · ${s.count} ${esc(t('reviews'))}</p>` + data.feedback.map(f => `<p class="small feedback-item">★ ${f.rating} — ${esc(f.comment || '')} <span class="muted">(${esc(f.author_name)})</span></p>`).join('')
          : `<p class="small muted">${esc(t('no_feedback'))}</p>`;
      }
      const mb = $('#btn-member-acc');
      if (mb) mb.onclick = async () => {
        try { await api('/api/membership/checkout', { method: 'POST', body: '{}' }); }
        catch (e) {
          if (e.code === 'payments_not_configured') $('#member-msg-acc').innerHTML = `${esc(t('pay_not_ready'))} <a href="${waLink('19298773979', 'Port Marché membership $5/year')}" target="_blank" rel="noopener">WhatsApp Top1 Energy</a>`;
          else toast(errText(e));
        }
      };
      const items = [
        ...data.listings.map(r => listingCard(r, r.kind === 'auction')),
        ...data.deliveries.map(deliveryCard)
      ];
      $('#my-items').innerHTML = items.join('');
      $('#my-empty').hidden = items.length > 0;
    }
  } catch {}
}
$('#form-signup').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, b = formData(form);
  try {
    const { user } = await api('/api/auth/signup', { method: 'POST', body: JSON.stringify(b) });
    ME = user; toast(t('welcome') + ' ' + user.full_name); loadAccount(); refreshAll();
  } catch (err) { toast(errText(err)); }
});
$('#form-login').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, b = formData(form);
  try {
    const { user } = await api('/api/auth/login', { method: 'POST', body: JSON.stringify(b) });
    ME = user; toast(t('welcome') + ' ' + user.full_name); loadAccount(); refreshAll();
  } catch (err) { toast(errText(err)); }
});
$('#form-profile').addEventListener('submit', async e => {
  e.preventDefault();
  const b = formData(e.target);
  try {
    const { user } = await api('/api/auth/profile', { method: 'POST', body: JSON.stringify(b) });
    ME = user; toast(t('profile_saved'));
  } catch (err) { toast(errText(err)); }
});
$('#btn-logout').addEventListener('click', async () => {
  await api('/api/auth/logout', { method: 'POST' });
  ME = null; toast(t('logged_out')); loadAccount(); refreshAll();
});

/* ---------- init ---------- */
(async () => {
  META = await api('/api/meta');
  const me = await api('/api/auth/me').catch(() => ({ user: null }));
  ME = me.user;
  applyLang();
  loadAccount();
})();

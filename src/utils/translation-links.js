'use strict';

// Mapping of EN vehicle type slugs to localized equivalents (used by regex pass for type+make combos)
const VEHICLE_TYPE_MAP = {
  es: {
    'special-of-the-month': 'especial-del-mes',
    'armored-suvs': 'suvs-blindados',
    'armored-sedans': 'sedanes-blindados',
    'armored-pickup-trucks': 'camionetas-blindadas',
    'armored-law-enforcement': 'fuerzas-del-orden-blindadas',
    'armored-cash-in-transit-cit': 'transporte-blindado-valores-cit',
    'armored-specialty-vehicles': 'vehiculos-blindados-especiales',
    'armored-pre-owned': 'blindados-pre-usados',
    'recently-sold-armored-vehicles': 'vehiculos-blindados-vendidos-recientemente',
    'armored-rental': 'alquiler-blindados',
    'armored-vans-and-buses': 'furgonetas-y-autobuses-blindados',
  },
  fr: {
    'special-of-the-month': 'offre-du-mois',
    'armored-suvs': 'suv-blindes',
    'armored-sedans': 'berlines-blindees',
    'armored-pickup-trucks': 'camionnettes-blindees',
    'armored-law-enforcement': 'forces-de-lordre-blindees',
    'armored-cash-in-transit-cit': 'transport-de-fonds-blinde',
    'armored-specialty-vehicles': 'vehicules-specialises-blindes',
    'armored-pre-owned': 'blindes-doccasion',
    'recently-sold-armored-vehicles': 'vehicules-blindes-vendus-recemment',
    'armored-rental': 'location-blindee',
    'armored-vans-and-buses': 'fourgons-et-autobus-blindes',
  },
  de: {
    'special-of-the-month': 'sonderangebot-des-monats',
    'armored-suvs': 'gepanzerte-suvs',
    'armored-sedans': 'gepanzerte-limousinen',
    'armored-pickup-trucks': 'gepanzerte-pickup-trucks',
    'armored-law-enforcement': 'gepanzerte-polizeifahrzeuge',
    'armored-cash-in-transit-cit': 'gepanzerte-geldtransporter',
    'armored-specialty-vehicles': 'gepanzerte-spezialfahrzeuge',
    'armored-pre-owned': 'gepanzerte-gebrauchtfahrzeuge',
    'recently-sold-armored-vehicles': 'kuerzlich-verkaufte-gepanzerte-fahrzeuge',
    'armored-rental': 'gepanzerte-mietfahrzeuge',
    'armored-vans-and-buses': 'gepanzerte-vans-und-busse',
  },
};

// Per-locale prefixes for the regex passes (slugs too numerous for static URL_MAPPINGS).
// Reason: the path segment differs by locale — ES uses /tipo/, FR uses /type/, DE uses /typ/.
const LOCALE_REGEX_CONFIG = {
  es: {
    locationsPrefix: '/es/ubicaciones-que-servimos',
    vehiclesTypePrefix: '/es/vehiculos-que-blindamos/tipo',
  },
  fr: {
    locationsPrefix: '/fr/regions-desservies',
    vehiclesTypePrefix: '/fr/vehicules-que-nous-blindons/type',
  },
  de: {
    locationsPrefix: '/de/regionen-die-wir-bedienen',
    vehiclesTypePrefix: '/de/fahrzeuge-die-wir-panzern/typ',
  },
};

const SKIP_FIELDS = new Set([
  'id', 'createdAt', 'updatedAt', 'publishedAt',
  'locale', 'localizations', 'created_by_id', 'updated_by_id',
]);

// URL mappings for different locales
const URL_MAPPINGS = {
  'es': {
    // Static / Informational Pages
    '/contact': '/es/contacto',
    '/about-us': '/es/hacerca-de-nosotros',
    '/all-downloads': '/es/todas-las-descargas',
    '/ballistic-chart': '/es/tabla-balistica',
    '/ballistic-testing': '/es/pruebas-balisticas',
    '/become-a-dealer': '/es/conviertase-en-distribuidor',
    '/design-and-engineering': '/es/diseno-e-ingenieria',
    '/manufacturing': '/es/fabricacion',
    '/privacy-policy': '/es/politica-de-privacidad',
    '/shipping-and-logistics': '/es/envio-y-logistica',
    '/sold-vehicles': '/es/vehiculos-vendidos',

    // Media
    '/media': '/es/medios',
    '/media/videos': '/es/medios/videos',
    '/media/trade-shows': '/es/medios/ferias-comerciales',

    // Vehicles We Armor – Listing + Make Filters
    '/vehicles-we-armor': '/es/vehiculos-que-blindamos',
    '/vehicles-we-armor?make=audi': '/es/vehiculos-que-blindamos?make=audi',
    '/vehicles-we-armor?make=bentley': '/es/vehiculos-que-blindamos?make=bentley',
    '/vehicles-we-armor?make=bmw': '/es/vehiculos-que-blindamos?make=bmw',
    '/vehicles-we-armor?make=bulldog': '/es/vehiculos-que-blindamos?make=bulldog',
    '/vehicles-we-armor?make=cadillac': '/es/vehiculos-que-blindamos?make=cadillac',
    '/vehicles-we-armor?make=chevrolet': '/es/vehiculos-que-blindamos?make=chevrolet',
    '/vehicles-we-armor?make=cuda': '/es/vehiculos-que-blindamos?make=cuda',
    '/vehicles-we-armor?make=cyclone': '/es/vehiculos-que-blindamos?make=cyclone',
    '/vehicles-we-armor?make=ford': '/es/vehiculos-que-blindamos?make=ford',
    '/vehicles-we-armor?make=genesis': '/es/vehiculos-que-blindamos?make=genesis',
    '/vehicles-we-armor?make=gmc': '/es/vehiculos-que-blindamos?make=gmc',
    '/vehicles-we-armor?make=honda': '/es/vehiculos-que-blindamos?make=honda',
    '/vehicles-we-armor?make=hummer': '/es/vehiculos-que-blindamos?make=hummer',
    '/vehicles-we-armor?make=infiniti': '/es/vehiculos-que-blindamos?make=infiniti',
    '/vehicles-we-armor?make=ineos': '/es/vehiculos-que-blindamos?make=ineos',
    '/vehicles-we-armor?make=international': '/es/vehiculos-que-blindamos?make=international',
    '/vehicles-we-armor?make=jeep': '/es/vehiculos-que-blindamos?make=jeep',
    '/vehicles-we-armor?make=lamborghini': '/es/vehiculos-que-blindamos?make=lamborghini',
    '/vehicles-we-armor?make=land-rover': '/es/vehiculos-que-blindamos?make=land-rover',
    '/vehicles-we-armor?make=lexus': '/es/vehiculos-que-blindamos?make=lexus',
    '/vehicles-we-armor?make=lincoln': '/es/vehiculos-que-blindamos?make=lincoln',
    '/vehicles-we-armor?make=mastiff': '/es/vehiculos-que-blindamos?make=mastiff',
    '/vehicles-we-armor?make=maybach': '/es/vehiculos-que-blindamos?make=maybach',
    '/vehicles-we-armor?make=mercedes-benz': '/es/vehiculos-que-blindamos?make=mercedes-benz',
    '/vehicles-we-armor?make=nissan': '/es/vehiculos-que-blindamos?make=nissan',
    '/vehicles-we-armor?make=omicron': '/es/vehiculos-que-blindamos?make=omicron',
    '/vehicles-we-armor?make=pit-bull': '/es/vehiculos-que-blindamos?make=pit-bull',
    '/vehicles-we-armor?make=pointer': '/es/vehiculos-que-blindamos?make=pointer',
    '/vehicles-we-armor?make=range-rover': '/es/vehiculos-que-blindamos?make=range-rover',
    '/vehicles-we-armor?make=rolls-royce': '/es/vehiculos-que-blindamos?make=rolls-royce',
    '/vehicles-we-armor?make=tesla': '/es/vehiculos-que-blindamos?make=tesla',
    '/vehicles-we-armor?make=toyota': '/es/vehiculos-que-blindamos?make=toyota',
    '/vehicles-we-armor?make=typhoon': '/es/vehiculos-que-blindamos?make=typhoon',

    // Vehicles We Armor – Type Categories
    '/vehicles-we-armor/type/special-of-the-month': '/es/vehiculos-que-blindamos/tipo/especial-del-mes',
    '/vehicles-we-armor/type/armored-suvs': '/es/vehiculos-que-blindamos/tipo/suvs-blindados',
    '/vehicles-we-armor/type/armored-sedans': '/es/vehiculos-que-blindamos/tipo/sedanes-blindados',
    '/vehicles-we-armor/type/armored-pickup-trucks': '/es/vehiculos-que-blindamos/tipo/camionetas-blindadas',
    '/vehicles-we-armor/type/armored-law-enforcement': '/es/vehiculos-que-blindamos/tipo/fuerzas-del-orden-blindadas',
    '/vehicles-we-armor/type/armored-cash-in-transit-cit': '/es/vehiculos-que-blindamos/tipo/transporte-blindado-valores-cit',
    '/vehicles-we-armor/type/armored-specialty-vehicles': '/es/vehiculos-que-blindamos/tipo/vehiculos-blindados-especiales',
    '/vehicles-we-armor/type/armored-pre-owned': '/es/vehiculos-que-blindamos/tipo/blindados-pre-usados',
    '/vehicles-we-armor/type/recently-sold-armored-vehicles': '/es/vehiculos-que-blindamos/tipo/vehiculos-blindados-vendidos-recientemente',
    '/vehicles-we-armor/type/armored-rental': '/es/vehiculos-que-blindamos/tipo/alquiler-blindados',
    '/vehicles-we-armor/type/armored-vans-and-buses': '/es/vehiculos-que-blindamos/tipo/furgonetas-y-autobuses-blindados',

    // Available Now – Listing
    '/armored-vehicles-for-sale': '/es/vehiculos-blindados-en-venta',

    // Available Now – Type Categories
    '/available-now/type/special-of-the-month': '/es/disponible-ahora/tipo/especial-del-mes',
    '/available-now/type/armored-suvs': '/es/disponible-ahora/tipo/suvs-blindados',
    '/available-now/type/armored-sedans': '/es/disponible-ahora/tipo/sedanes-blindados',
    '/available-now/type/armored-pickup-trucks': '/es/disponible-ahora/tipo/camionetas-blindadas',
    '/available-now/type/armored-law-enforcement': '/es/disponible-ahora/tipo/fuerzas-del-orden-blindadas',
    '/available-now/type/armored-cash-in-transit-cit': '/es/disponible-ahora/tipo/transporte-blindado-valores-cit',
    '/available-now/type/armored-specialty-vehicles': '/es/disponible-ahora/tipo/vehiculos-blindados-especiales',
    '/available-now/type/armored-pre-owned': '/es/disponible-ahora/tipo/blindados-pre-usados',
    '/available-now/type/recently-sold-armored-vehicles': '/es/disponible-ahora/tipo/vehiculos-blindados-vendidos-recientemente',
    '/available-now/type/armored-rental': '/es/disponible-ahora/tipo/alquiler-blindados',
    '/available-now/type/armored-vans-and-buses': '/es/disponible-ahora/tipo/furgonetas-y-autobuses-blindados',

    // Rental Vehicles
    '/rental-vehicles': '/es/vehiculos-de-renta',

    // Blog
    '/blog': '/es/blog',

    // News
    '/news': '/es/noticias',

    '/faqs': '/es/preguntas-frecuentes',

    // Locations – Listing only (individual locations handled by regex)
    '/locations-we-serve': '/es/ubicaciones-que-servimos',
  },
  'fr': {
    // Static / Informational Pages
    '/contact': '/fr/contact',
    '/about-us': '/fr/a-propos',
    '/all-downloads': '/fr/tous-les-telechargements',
    '/ballistic-chart': '/fr/tableau-balistique',
    '/ballistic-testing': '/fr/tests-balistiques',
    '/become-a-dealer': '/fr/devenir-concessionnaire',
    '/design-and-engineering': '/fr/conception-et-ingenierie',
    '/manufacturing': '/fr/fabrication',
    '/privacy-policy': '/fr/politique-de-confidentialite',
    '/shipping-and-logistics': '/fr/expedition-et-logistique',
    '/sold-vehicles': '/fr/vehicules-vendus',

    // Media
    '/media': '/fr/medias',
    '/media/videos': '/fr/medias/videos',
    '/media/trade-shows': '/fr/medias/salons-professionnels',

    // Vehicles We Armor – Listing + Make Filters
    '/vehicles-we-armor': '/fr/vehicules-que-nous-blindons',
    '/vehicles-we-armor?make=audi': '/fr/vehicules-que-nous-blindons?make=audi',
    '/vehicles-we-armor?make=bentley': '/fr/vehicules-que-nous-blindons?make=bentley',
    '/vehicles-we-armor?make=bmw': '/fr/vehicules-que-nous-blindons?make=bmw',
    '/vehicles-we-armor?make=bulldog': '/fr/vehicules-que-nous-blindons?make=bulldog',
    '/vehicles-we-armor?make=cadillac': '/fr/vehicules-que-nous-blindons?make=cadillac',
    '/vehicles-we-armor?make=chevrolet': '/fr/vehicules-que-nous-blindons?make=chevrolet',
    '/vehicles-we-armor?make=cuda': '/fr/vehicules-que-nous-blindons?make=cuda',
    '/vehicles-we-armor?make=cyclone': '/fr/vehicules-que-nous-blindons?make=cyclone',
    '/vehicles-we-armor?make=ford': '/fr/vehicules-que-nous-blindons?make=ford',
    '/vehicles-we-armor?make=genesis': '/fr/vehicules-que-nous-blindons?make=genesis',
    '/vehicles-we-armor?make=gmc': '/fr/vehicules-que-nous-blindons?make=gmc',
    '/vehicles-we-armor?make=honda': '/fr/vehicules-que-nous-blindons?make=honda',
    '/vehicles-we-armor?make=hummer': '/fr/vehicules-que-nous-blindons?make=hummer',
    '/vehicles-we-armor?make=infiniti': '/fr/vehicules-que-nous-blindons?make=infiniti',
    '/vehicles-we-armor?make=ineos': '/fr/vehicules-que-nous-blindons?make=ineos',
    '/vehicles-we-armor?make=international': '/fr/vehicules-que-nous-blindons?make=international',
    '/vehicles-we-armor?make=jeep': '/fr/vehicules-que-nous-blindons?make=jeep',
    '/vehicles-we-armor?make=lamborghini': '/fr/vehicules-que-nous-blindons?make=lamborghini',
    '/vehicles-we-armor?make=land-rover': '/fr/vehicules-que-nous-blindons?make=land-rover',
    '/vehicles-we-armor?make=lexus': '/fr/vehicules-que-nous-blindons?make=lexus',
    '/vehicles-we-armor?make=lincoln': '/fr/vehicules-que-nous-blindons?make=lincoln',
    '/vehicles-we-armor?make=mastiff': '/fr/vehicules-que-nous-blindons?make=mastiff',
    '/vehicles-we-armor?make=maybach': '/fr/vehicules-que-nous-blindons?make=maybach',
    '/vehicles-we-armor?make=mercedes-benz': '/fr/vehicules-que-nous-blindons?make=mercedes-benz',
    '/vehicles-we-armor?make=nissan': '/fr/vehicules-que-nous-blindons?make=nissan',
    '/vehicles-we-armor?make=omicron': '/fr/vehicules-que-nous-blindons?make=omicron',
    '/vehicles-we-armor?make=pit-bull': '/fr/vehicules-que-nous-blindons?make=pit-bull',
    '/vehicles-we-armor?make=pointer': '/fr/vehicules-que-nous-blindons?make=pointer',
    '/vehicles-we-armor?make=range-rover': '/fr/vehicules-que-nous-blindons?make=range-rover',
    '/vehicles-we-armor?make=rolls-royce': '/fr/vehicules-que-nous-blindons?make=rolls-royce',
    '/vehicles-we-armor?make=tesla': '/fr/vehicules-que-nous-blindons?make=tesla',
    '/vehicles-we-armor?make=toyota': '/fr/vehicules-que-nous-blindons?make=toyota',
    '/vehicles-we-armor?make=typhoon': '/fr/vehicules-que-nous-blindons?make=typhoon',

    // Vehicles We Armor – Type Categories
    '/vehicles-we-armor/type/special-of-the-month': '/fr/vehicules-que-nous-blindons/type/offre-du-mois',
    '/vehicles-we-armor/type/armored-suvs': '/fr/vehicules-que-nous-blindons/type/suv-blindes',
    '/vehicles-we-armor/type/armored-sedans': '/fr/vehicules-que-nous-blindons/type/berlines-blindees',
    '/vehicles-we-armor/type/armored-pickup-trucks': '/fr/vehicules-que-nous-blindons/type/camionnettes-blindees',
    '/vehicles-we-armor/type/armored-law-enforcement': '/fr/vehicules-que-nous-blindons/type/forces-de-lordre-blindees',
    '/vehicles-we-armor/type/armored-cash-in-transit-cit': '/fr/vehicules-que-nous-blindons/type/transport-de-fonds-blinde',
    '/vehicles-we-armor/type/armored-specialty-vehicles': '/fr/vehicules-que-nous-blindons/type/vehicules-specialises-blindes',
    '/vehicles-we-armor/type/armored-pre-owned': '/fr/vehicules-que-nous-blindons/type/blindes-doccasion',
    '/vehicles-we-armor/type/recently-sold-armored-vehicles': '/fr/vehicules-que-nous-blindons/type/vehicules-blindes-vendus-recemment',
    '/vehicles-we-armor/type/armored-rental': '/fr/vehicules-que-nous-blindons/type/location-blindee',
    '/vehicles-we-armor/type/armored-vans-and-buses': '/fr/vehicules-que-nous-blindons/type/fourgons-et-autobus-blindes',

    // Available Now – Listing
    '/armored-vehicles-for-sale': '/fr/vehicules-blindes-a-vendre',

    // Available Now – Type Categories
    '/available-now/type/special-of-the-month': '/fr/disponible-maintenant/type/offre-du-mois',
    '/available-now/type/armored-suvs': '/fr/disponible-maintenant/type/suv-blindes',
    '/available-now/type/armored-sedans': '/fr/disponible-maintenant/type/berlines-blindees',
    '/available-now/type/armored-pickup-trucks': '/fr/disponible-maintenant/type/camionnettes-blindees',
    '/available-now/type/armored-law-enforcement': '/fr/disponible-maintenant/type/forces-de-lordre-blindees',
    '/available-now/type/armored-cash-in-transit-cit': '/fr/disponible-maintenant/type/transport-de-fonds-blinde',
    '/available-now/type/armored-specialty-vehicles': '/fr/disponible-maintenant/type/vehicules-specialises-blindes',
    '/available-now/type/armored-pre-owned': '/fr/disponible-maintenant/type/blindes-doccasion',
    '/available-now/type/recently-sold-armored-vehicles': '/fr/disponible-maintenant/type/vehicules-blindes-vendus-recemment',
    '/available-now/type/armored-rental': '/fr/disponible-maintenant/type/location-blindee',
    '/available-now/type/armored-vans-and-buses': '/fr/disponible-maintenant/type/fourgons-et-autobus-blindes',

    // Rental Vehicles
    '/rental-vehicles': '/fr/vehicules-de-location',

    // Blog
    '/blog': '/fr/blog',

    // News
    '/news': '/fr/actualites',

    '/faqs': '/fr/faq',

    // Locations – Listing only (individual locations handled by regex)
    '/locations-we-serve': '/fr/regions-desservies',
  },
  'de': {
    // Static / Informational Pages
    '/contact': '/de/kontakt',
    '/about-us': '/de/ueber-uns',
    '/all-downloads': '/de/alle-downloads',
    '/ballistic-chart': '/de/ballistische-tabelle',
    '/ballistic-testing': '/de/ballistische-tests',
    '/become-a-dealer': '/de/haendler-werden',
    '/design-and-engineering': '/de/design-und-engineering',
    '/manufacturing': '/de/fertigung',
    '/privacy-policy': '/de/datenschutz',
    '/shipping-and-logistics': '/de/versand-und-logistik',
    '/sold-vehicles': '/de/verkaufte-fahrzeuge',

    // Media
    '/media': '/de/medien',
    '/media/videos': '/de/medien/videos',
    '/media/trade-shows': '/de/medien/fachmessen',

    // Vehicles We Armor – Listing + Make Filters
    '/vehicles-we-armor': '/de/fahrzeuge-die-wir-panzern',
    '/vehicles-we-armor?make=audi': '/de/fahrzeuge-die-wir-panzern?make=audi',
    '/vehicles-we-armor?make=bentley': '/de/fahrzeuge-die-wir-panzern?make=bentley',
    '/vehicles-we-armor?make=bmw': '/de/fahrzeuge-die-wir-panzern?make=bmw',
    '/vehicles-we-armor?make=bulldog': '/de/fahrzeuge-die-wir-panzern?make=bulldog',
    '/vehicles-we-armor?make=cadillac': '/de/fahrzeuge-die-wir-panzern?make=cadillac',
    '/vehicles-we-armor?make=chevrolet': '/de/fahrzeuge-die-wir-panzern?make=chevrolet',
    '/vehicles-we-armor?make=cuda': '/de/fahrzeuge-die-wir-panzern?make=cuda',
    '/vehicles-we-armor?make=cyclone': '/de/fahrzeuge-die-wir-panzern?make=cyclone',
    '/vehicles-we-armor?make=ford': '/de/fahrzeuge-die-wir-panzern?make=ford',
    '/vehicles-we-armor?make=genesis': '/de/fahrzeuge-die-wir-panzern?make=genesis',
    '/vehicles-we-armor?make=gmc': '/de/fahrzeuge-die-wir-panzern?make=gmc',
    '/vehicles-we-armor?make=honda': '/de/fahrzeuge-die-wir-panzern?make=honda',
    '/vehicles-we-armor?make=hummer': '/de/fahrzeuge-die-wir-panzern?make=hummer',
    '/vehicles-we-armor?make=infiniti': '/de/fahrzeuge-die-wir-panzern?make=infiniti',
    '/vehicles-we-armor?make=ineos': '/de/fahrzeuge-die-wir-panzern?make=ineos',
    '/vehicles-we-armor?make=international': '/de/fahrzeuge-die-wir-panzern?make=international',
    '/vehicles-we-armor?make=jeep': '/de/fahrzeuge-die-wir-panzern?make=jeep',
    '/vehicles-we-armor?make=lamborghini': '/de/fahrzeuge-die-wir-panzern?make=lamborghini',
    '/vehicles-we-armor?make=land-rover': '/de/fahrzeuge-die-wir-panzern?make=land-rover',
    '/vehicles-we-armor?make=lexus': '/de/fahrzeuge-die-wir-panzern?make=lexus',
    '/vehicles-we-armor?make=lincoln': '/de/fahrzeuge-die-wir-panzern?make=lincoln',
    '/vehicles-we-armor?make=mastiff': '/de/fahrzeuge-die-wir-panzern?make=mastiff',
    '/vehicles-we-armor?make=maybach': '/de/fahrzeuge-die-wir-panzern?make=maybach',
    '/vehicles-we-armor?make=mercedes-benz': '/de/fahrzeuge-die-wir-panzern?make=mercedes-benz',
    '/vehicles-we-armor?make=nissan': '/de/fahrzeuge-die-wir-panzern?make=nissan',
    '/vehicles-we-armor?make=omicron': '/de/fahrzeuge-die-wir-panzern?make=omicron',
    '/vehicles-we-armor?make=pit-bull': '/de/fahrzeuge-die-wir-panzern?make=pit-bull',
    '/vehicles-we-armor?make=pointer': '/de/fahrzeuge-die-wir-panzern?make=pointer',
    '/vehicles-we-armor?make=range-rover': '/de/fahrzeuge-die-wir-panzern?make=range-rover',
    '/vehicles-we-armor?make=rolls-royce': '/de/fahrzeuge-die-wir-panzern?make=rolls-royce',
    '/vehicles-we-armor?make=tesla': '/de/fahrzeuge-die-wir-panzern?make=tesla',
    '/vehicles-we-armor?make=toyota': '/de/fahrzeuge-die-wir-panzern?make=toyota',
    '/vehicles-we-armor?make=typhoon': '/de/fahrzeuge-die-wir-panzern?make=typhoon',

    // Vehicles We Armor – Type Categories
    '/vehicles-we-armor/type/special-of-the-month': '/de/fahrzeuge-die-wir-panzern/typ/sonderangebot-des-monats',
    '/vehicles-we-armor/type/armored-suvs': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-suvs',
    '/vehicles-we-armor/type/armored-sedans': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-limousinen',
    '/vehicles-we-armor/type/armored-pickup-trucks': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-pickup-trucks',
    '/vehicles-we-armor/type/armored-law-enforcement': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-polizeifahrzeuge',
    '/vehicles-we-armor/type/armored-cash-in-transit-cit': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-geldtransporter',
    '/vehicles-we-armor/type/armored-specialty-vehicles': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-spezialfahrzeuge',
    '/vehicles-we-armor/type/armored-pre-owned': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-gebrauchtfahrzeuge',
    '/vehicles-we-armor/type/recently-sold-armored-vehicles': '/de/fahrzeuge-die-wir-panzern/typ/kuerzlich-verkaufte-gepanzerte-fahrzeuge',
    '/vehicles-we-armor/type/armored-rental': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-mietfahrzeuge',
    '/vehicles-we-armor/type/armored-vans-and-buses': '/de/fahrzeuge-die-wir-panzern/typ/gepanzerte-vans-und-busse',

    // Available Now – Listing
    '/armored-vehicles-for-sale': '/de/gepanzerte-fahrzeuge-kaufen',

    // Available Now – Type Categories
    '/available-now/type/special-of-the-month': '/de/sofort-verfuegbar/typ/sonderangebot-des-monats',
    '/available-now/type/armored-suvs': '/de/sofort-verfuegbar/typ/gepanzerte-suvs',
    '/available-now/type/armored-sedans': '/de/sofort-verfuegbar/typ/gepanzerte-limousinen',
    '/available-now/type/armored-pickup-trucks': '/de/sofort-verfuegbar/typ/gepanzerte-pickup-trucks',
    '/available-now/type/armored-law-enforcement': '/de/sofort-verfuegbar/typ/gepanzerte-polizeifahrzeuge',
    '/available-now/type/armored-cash-in-transit-cit': '/de/sofort-verfuegbar/typ/gepanzerte-geldtransporter',
    '/available-now/type/armored-specialty-vehicles': '/de/sofort-verfuegbar/typ/gepanzerte-spezialfahrzeuge',
    '/available-now/type/armored-pre-owned': '/de/sofort-verfuegbar/typ/gepanzerte-gebrauchtfahrzeuge',
    '/available-now/type/recently-sold-armored-vehicles': '/de/sofort-verfuegbar/typ/kuerzlich-verkaufte-gepanzerte-fahrzeuge',
    '/available-now/type/armored-rental': '/de/sofort-verfuegbar/typ/gepanzerte-mietfahrzeuge',
    '/available-now/type/armored-vans-and-buses': '/de/sofort-verfuegbar/typ/gepanzerte-vans-und-busse',

    // Rental Vehicles
    '/rental-vehicles': '/de/mietfahrzeuge',

    // Blog
    '/blog': '/de/blog',

    // News
    '/news': '/de/neuigkeiten',

    '/faqs': '/de/faq',

    // Locations – Listing only (individual locations handled by regex)
    '/locations-we-serve': '/de/regionen-die-wir-bedienen',
  },
};

// Detail pages whose slug is localized per entry, so the localized URL can only be
// resolved from the DB. Bases mirror routes.js in the frontend.
const SLUG_ROUTES = [
  {
    uids: ['api::knowledge-base.knowledge-base', 'api::knowledge-base-category.knowledge-base-category'],
    bases: { en: '/faqs', es: '/preguntas-frecuentes', fr: '/faq', de: '/faq' },
  },
  {
    uids: ['api::blog.blog'],
    bases: { en: '/news', es: '/noticias', fr: '/actualites', de: '/neuigkeiten' },
  },
  {
    uids: ['api::blog-evergreen.blog-evergreen'],
    bases: { en: '/blog', es: '/blog', fr: '/blog', de: '/blog' },
  },
  {
    uids: ['api::vehicles-we-armor.vehicles-we-armor'],
    bases: { en: '/vehicles-we-armor', es: '/vehiculos-que-blindamos', fr: '/vehicules-que-nous-blindons', de: '/fahrzeuge-die-wir-panzern' },
  },
  {
    uids: ['api::inventory.inventory'],
    bases: { en: '/available-now', es: '/disponible-ahora', fr: '/disponible-maintenant', de: '/sofort-verfuegbar' },
  },
  {
    uids: ['api::inventory.inventory'],
    bases: { en: '/rental-vehicles', es: '/vehiculos-de-renta', fr: '/vehicules-de-location', de: '/mietfahrzeuge' },
  },
  {
    uids: ['api::author.author'],
    bases: { en: '/author', es: '/autora', fr: '/auteur', de: '/autor' },
  },
  {
    uids: ['api::career.career'],
    bases: { en: '/careers', es: '/carreras', fr: '/carrieres', de: '/karriere' },
  },
];

// Reason: a single save fires the lifecycle once per locale, and the backfill
// script processes hundreds of entries — cache briefly instead of re-querying each time.
const SLUG_CACHE_TTL_MS = 60 * 1000;
const slugMappingCache = new Map();

// Builds { '/faqs/<en-slug>': '/es/preguntas-frecuentes/<es-slug>', ... } from the DB.
// Also maps already-broken '/es/preguntas-frecuentes/<en-slug>' links so the backfill
// can repair content translated before this existed.
// Entries without a translation in `locale` are left out on purpose: the EN link
// still works, and a later backfill run can translate it once the translation exists.
const buildSlugMappings = async (strapi, locale) => {
  const mappings = {};

  // Reason: inventory backs two routes — query each content type once per build.
  const entriesByUid = new Map();
  const fetchEntries = async (uid) => {
    if (!entriesByUid.has(uid)) {
      // Reason: db.query returns drafts too; linking to an unpublished translation
      // would 404, so those are treated as untranslated and keep the EN link.
      const hasDrafts = strapi.contentTypes[uid].options?.draftAndPublish === true;
      const entries = await strapi.db.query(uid).findMany({
        where: { locale: 'en' },
        select: ['slug'],
        populate: { localizations: { select: ['slug', 'locale', ...(hasDrafts ? ['publishedAt'] : [])] } },
      });
      entriesByUid.set(uid, { entries, hasDrafts });
    }
    return entriesByUid.get(uid);
  };

  for (const { uids, bases } of SLUG_ROUTES) {
    const localeBase = `/${locale}${bases[locale]}`;

    const pairs = [];
    for (const uid of uids) {
      if (!strapi.contentTypes[uid]) continue;
      const { entries, hasDrafts } = await fetchEntries(uid);
      for (const { slug, localizations } of entries) {
        if (!slug) continue;
        const localized = localizations
          ?.find(l => l.locale === locale && (!hasDrafts || l.publishedAt))?.slug;
        pairs.push({ enSlug: slug, localizedSlug: localized });
      }
    }

    const validLocalizedSlugs = new Set(pairs.map(p => p.localizedSlug).filter(Boolean));
    for (const { enSlug, localizedSlug } of pairs) {
      if (!localizedSlug) continue;
      mappings[`${bases.en}/${enSlug}`] = `${localeBase}/${localizedSlug}`;
      if (enSlug !== localizedSlug && !validLocalizedSlugs.has(enSlug)) {
        mappings[`${localeBase}/${enSlug}`] = `${localeBase}/${localizedSlug}`;
      }
    }
  }

  return mappings;
};

const getUrlMappings = async (strapi, locale) => {
  if (!URL_MAPPINGS[locale]) return undefined;

  const cached = slugMappingCache.get(locale);
  if (cached && Date.now() - cached.at < SLUG_CACHE_TTL_MS) return cached.promise;

  // Reason: caching the promise (not the result) lets hooks that fire at the same
  // time for one locale share a single DB build instead of each running their own.
  const promise = buildSlugMappings(strapi, locale)
    .then(slugMappings => ({ ...URL_MAPPINGS[locale], ...slugMappings }));
  slugMappingCache.set(locale, { at: Date.now(), promise });
  promise.catch(() => slugMappingCache.delete(locale));
  return promise;
};

// Reason: with DB slugs the key set runs into the thousands; compiling it per string
// field was the main cost. Keyed by the mappings object, so a cache refresh drops it.
const combinedRegexCache = new WeakMap();

const getCombinedRegex = (mappings) => {
  if (combinedRegexCache.has(mappings)) return combinedRegexCache.get(mappings);

  // Build a single regex that handles markdown links and standalone URLs in one pass.
  // Longest URLs first so longer paths aren't partially matched by shorter ones.
  const escapedUrls = Object.keys(mappings)
    .sort((a, b) => b.length - a.length)
    .map(url => url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  const urlPattern = escapedUrls.join('|');

  // Reason: matching markdown links as the first alternative ensures the entire
  // [text](url) is consumed before the standalone alternative can see the URL.
  // Reason: negative lookbehind (?<!\w) on the standalone alternative prevents
  // matching source URLs as substrings inside already-translated URLs.
  // E.g. "/contact" won't match inside "/es/contacto" because "s" precedes it.
  // Reason: the lookahead stops a listing key from matching the start of a longer
  // path: "/faqs" inside "/faqs/<unmapped-slug>" would otherwise become
  // "/es/preguntas-frecuentes/<unmapped-slug>" — a half-translated, broken URL.
  // Reason: "/" and "." in the lookbehind keep external hosts intact,
  // e.g. "https://news.un.org" must not become "https://es/noticias.un.org".
  const combinedRegex = new RegExp(
    `(\\[[^\\]]+\\]\\()(${urlPattern})(\\))|((?<![\\w/.])(?:${urlPattern})(?![\\w/-]))`,
    'g'
  );
  combinedRegexCache.set(mappings, combinedRegex);
  return combinedRegex;
};

function fixMarkdownLinks(text, locale, mappings) {
  if (!text || typeof text !== 'string') return text;

  // Fix the bracket issue: [text](</url>) -> [text](/url)
  let fixedText = text.replace(/\]\(<([^>]+)>\)/g, ']($1)');

  // Every pattern below starts with "/", so most fields (titles, enums) skip the scan.
  if (!mappings || !fixedText.includes('/')) return fixedText;

  fixedText = fixedText.replace(getCombinedRegex(mappings), (match, linkPrefix, linkUrl, linkSuffix, standaloneUrl) => {
    if (linkPrefix) {
      // Markdown link – translate only the URL portion
      return `${linkPrefix}${mappings[linkUrl] || linkUrl}${linkSuffix}`;
    }
    // Standalone URL
    return mappings[standaloneUrl] || standaloneUrl;
  });

  // Regex passes: patterns that can't be covered by static URL_MAPPINGS
  const regexCfg = LOCALE_REGEX_CONFIG[locale];
  if (regexCfg) {
    // Translate /locations-we-serve/<slug> URLs (200+ locations handled automatically)
    fixedText = fixedText.replace(
      /\/locations-we-serve\/([^")\s]+)/g,
      `${regexCfg.locationsPrefix}/$1`
    );

    // Translate /vehicles-we-armor/type/<type>?<query> URLs (type+make filter combos)
    fixedText = fixedText.replace(
      /\/vehicles-we-armor\/type\/([\w-]+)(\?[^")\s]*)/g,
      (match, typeSlug, query) => {
        const mapped = VEHICLE_TYPE_MAP[locale]?.[typeSlug];
        if (mapped) return `${regexCfg.vehiclesTypePrefix}/${mapped}${query}`;
        return match;
      }
    );
  }

  return fixedText;
}

// Reason: DeepL translates URL-only fields (e.g. "/about-us" → "/sobre nosotros"),
// so we can't match EN URLs in the ES text after translation. When enContent is
// provided, walk both trees in parallel: if the EN field value is an exact key in
// URL_MAPPINGS, replace the ES value with the correct mapped URL regardless of what
// DeepL wrote. For richtext with embedded links, fall back to fixMarkdownLinks.
function processContent(content, locale, enContent = undefined, mappings) {
  if (!content) return content;

  if (typeof content === 'string') {
    if (mappings && typeof enContent === 'string' && mappings[enContent]) {
      return mappings[enContent];
    }
    return fixMarkdownLinks(content, locale, mappings);
  }

  if (Array.isArray(content)) {
    // Zip with EN array if lengths match so dynamic zone components align by index
    if (Array.isArray(enContent) && enContent.length === content.length) {
      return content.map((item, i) => processContent(item, locale, enContent[i], mappings));
    }
    return content.map(item => processContent(item, locale, undefined, mappings));
  }

  if (typeof content === 'object') {
    const processed = {};
    for (const [key, value] of Object.entries(content)) {
      if (SKIP_FIELDS.has(key) || key.endsWith('_id') || key.endsWith('Id') || key === '__component') {
        processed[key] = value;
      } else {
        processed[key] = processContent(value, locale, enContent?.[key], mappings);
      }
    }
    return processed;
  }

  return content;
}

// Shared across the lifecycle hook and the backfill script so an update made by
// one doesn't re-trigger processing in the other (afterUpdate fires on our own write).
const processingEntries = new Set();

// Rewrites EN links in a single localized entry. Returns the list of fields that
// changed (or would change, with dryRun). Throws on DB errors — callers decide how to log.
const fixEntryLinks = async (strapi, contentType, id, locale, { dryRun = false } = {}) => {
  const { getFullPopulateObject } = require('strapi-plugin-populate-deep/server/helpers');
  const entryKey = `${contentType}-${id}`;
  if (processingEntries.has(entryKey)) return [];

  try {
    processingEntries.add(entryKey);

    // Reason: getFullPopulateObject returns { populate: { ... } } wrapper —
    // unwrap it so entityService.findOne receives the correct params shape.
    const modelObject = getFullPopulateObject(contentType, 2);
    const populateConfig = modelObject?.populate || modelObject;
    const fullEntry = await strapi.entityService.findOne(contentType, id, {
      populate: {
        ...(populateConfig === true ? {} : populateConfig),
        // Ensure localizations includes locale so we can find the EN entry
        localizations: { fields: ['id', 'locale'] },
      },
    });
    if (!fullEntry) return [];

    // Fetch the EN entry so we can detect DeepL-mangled URL fields by comparing
    // the EN value against URL_MAPPINGS rather than searching the ES text.
    let enEntry = null;
    const enLocalization = fullEntry.localizations?.find(l => l.locale === 'en');
    if (enLocalization) {
      enEntry = await strapi.entityService.findOne(contentType, enLocalization.id, {
        populate: populateConfig === true ? {} : populateConfig,
      });
    }

    const mappings = await getUrlMappings(strapi, locale);
    const processedData = processContent(fullEntry, locale, enEntry || undefined, mappings);

    // Build update payload with only changed fields
    // Reason: relations/media are populated with the related entries' own text, so
    // they'd always "differ" and get written back as full objects. Links inside
    // related entries are fixed when those entries themselves are processed.
    const { attributes } = strapi.contentTypes[contentType];
    const updateData = {};
    for (const [key, value] of Object.entries(processedData)) {
      if (SKIP_FIELDS.has(key) || key.endsWith('_id') || key.endsWith('Id')) continue;
      if (['relation', 'media'].includes(attributes[key]?.type)) continue;
      if (JSON.stringify(value) !== JSON.stringify(fullEntry[key])) {
        updateData[key] = value;
      }
    }

    const changedKeys = Object.keys(updateData);
    if (changedKeys.length > 0 && !dryRun) {
      // Reason: entityService.update handles dynamic zones (stored in separate
      // component tables) that db.query would silently skip. The processingEntries
      // Set guard above prevents the infinite loop when afterUpdate re-fires.
      await strapi.entityService.update(contentType, id, {
        data: updateData,
      });
    }
    return changedKeys;
  } finally {
    processingEntries.delete(entryKey);
  }
};

module.exports = {
  URL_MAPPINGS,
  fixEntryLinks,
};

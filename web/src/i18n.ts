// All public copy lives here, in English and Spanish.
// To change a text on the site, edit it here (both languages).

export type Lang = 'en' | 'es';

export const copy = {
  en: {
    meta: {
      title: 'Vaiving: surprise trips, flights + hotel booked for you',
      description:
        'Choose your budget and your dates. Vaiving books flights and hotel and reveals your destination 72 hours before take-off.',
    },
    nav: { how: 'How it works', budget: 'Budget classes', roadmap: 'Roadmap', join: 'Join the waitlist', menu: 'Menu' },
    hero: {
      tagline: 'You vibe, we vibe.',
      title: 'Choose the budget and the dates. We choose the destination.',
      lead: 'Say hello to Travel 2.0: flights + hotel, low-cost or luxury, booked for you in 3 steps. You find out where you are going 72 hours before take-off.',
    },
    board: {
      label: 'Departures',
      destination: 'Destination',
      from: 'From',
      budget: 'Class',
      budgetValue: 'LOW-COST',
      reveal: 'Reveal',
      revealValue: '72H BEFORE',
      caption: 'Your destination stays secret until 72 hours before you fly.',
      aria: 'Departure board. Destination: secret until 72 hours before departure.',
    },
    form: {
      label: 'Email address',
      placeholder: 'you@email.com',
      button: "I'm Vaiving",
      sending: 'Sending…',
      note: 'Join the waitlist and get 25% off your first trip at launch.',
      success: "You're on the list. We'll email you before launch. Meanwhile, follow us on Instagram and LinkedIn.",
      error: "That didn't go through. Check the email address and try again.",
    },
    how: {
      title: 'How it works',
      intro: 'Book it for yourself or give it as a gift.',
      steps: [
        { title: 'Design the trip', text: 'Tell us where you fly from, your budget class and your dates.' },
        { title: 'Share your details', text: "Tell us who's travelling. We book the flights and the hotel for you." },
        { title: 'Pay and vibe', text: 'Pay once. 72 hours before departure, we reveal where you are going.' },
      ],
      where:
        'You can fly from any country in the Schengen Area, and from Bulgaria, Croatia, Cyprus, Ireland and the United Kingdom.',
    },
    budget: {
      title: 'Low-cost or luxury, you pick the class',
      intro: 'Every class includes flights, hotel and a travel guide made for your trip.',
      tiers: [
        {
          name: 'Low-cost',
          level: 1,
          points: [
            '3-star hotel, as close to the city centre as possible',
            'Low-cost airlines',
            'Seats and luggage not included: add what you need',
            'Travel guide for your trip',
          ],
        },
        {
          name: 'Mid-cost',
          level: 2,
          points: [
            '4 or 5-star hotel in the city centre',
            'Low-cost or full-service airlines',
            'Seat in the first 5 rows on low-cost flights',
            'Guide with local restaurants and airport transfers',
          ],
        },
        {
          name: 'Luxury',
          level: 3,
          points: [
            '5-star hotel in the city centre, suite upgrades available',
            'Full-service airlines, business or first class on request',
            'A driver waiting for you when you land',
            'Personal guide and 24/7 support during the trip',
          ],
        },
      ],
    },
    roadmap: {
      title: "Where we're heading",
      intro: 'From a travel platform to the travel platform.',
      now: 'Now',
      stages: [
        { when: 'Now', title: 'Launch at vaiving.com', text: 'Partnerships with airlines and hotels. Goal: our first 1,000 Vaivers.' },
        { when: 'Stage 1', title: 'AI integration', text: '' },
        { when: 'Stage 2', title: 'Social network', text: '' },
        { when: 'Stage 3', title: 'Blockchain', text: '' },
        { when: 'Future', title: 'To be decided', text: 'Revenue goes back into the platform as it grows.' },
      ],
    },
    cta: { title: 'Ready for take-off?', text: 'Early Vaivers get 25% off their first trip.' },
    footer: { rights: 'Vaiving Ltd.', lang: 'Language' },
  },
  es: {
    meta: {
      title: 'Vaiving: viajes sorpresa, vuelos + hotel reservados por ti',
      description:
        'Elige tu presupuesto y tus fechas. Vaiving reserva vuelos y hotel y te revela el destino 72 horas antes del despegue.',
    },
    nav: { how: 'Cómo funciona', budget: 'Categorías', roadmap: 'Hoja de ruta', join: 'Únete a la lista', menu: 'Menú' },
    hero: {
      tagline: 'You vibe, we vibe.',
      title: 'Tú eliges el presupuesto y las fechas. Nosotros, el destino.',
      lead: 'Hola, Travel 2.0: vuelos + hotel, low-cost o lujo, reservados por ti en 3 pasos. Descubres adónde vas 72 horas antes del despegue.',
    },
    board: {
      label: 'Salidas',
      destination: 'Destino',
      from: 'Desde',
      budget: 'Clase',
      budgetValue: 'LOW-COST',
      reveal: 'Revelado',
      revealValue: '72H ANTES',
      caption: 'Tu destino es secreto hasta 72 horas antes de volar.',
      aria: 'Panel de salidas. Destino: secreto hasta 72 horas antes de la salida.',
    },
    form: {
      label: 'Correo electrónico',
      placeholder: 'tu@email.com',
      button: '¡Estoy Vaiving!',
      sending: 'Enviando…',
      note: 'Únete a la lista de espera y consigue un 25% de descuento en tu primer viaje.',
      success: '¡Ya estás en la lista! Te escribiremos antes del lanzamiento. Mientras, síguenos en Instagram y LinkedIn.',
      error: 'No se ha podido enviar. Comprueba que el e-mail sea correcto e inténtalo de nuevo.',
    },
    how: {
      title: 'Cómo funciona',
      intro: 'Resérvalo para ti o regálalo.',
      steps: [
        { title: 'Diseña el viaje', text: 'Dinos desde dónde vuelas, tu categoría de presupuesto y tus fechas.' },
        { title: 'Danos tus datos', text: 'Dinos quién viaja. Nosotros reservamos los vuelos y el hotel.' },
        { title: 'Paga y vibra', text: 'Pagas una vez. 72 horas antes de la salida te revelamos adónde vas.' },
      ],
      where:
        'Puedes volar desde cualquier país del espacio Schengen, y desde Bulgaria, Croacia, Chipre, Irlanda y el Reino Unido.',
    },
    budget: {
      title: 'Low-cost o lujo, tú eliges la categoría',
      intro: 'Todas incluyen vuelos, hotel y una guía de viaje hecha para ti.',
      tiers: [
        {
          name: 'Low-cost',
          level: 1,
          points: [
            'Hotel de 3 estrellas, lo más cerca posible del centro',
            'Aerolíneas low-cost',
            'Asiento y equipaje no incluidos: añade lo que necesites',
            'Guía de viaje para tu destino',
          ],
        },
        {
          name: 'Mid-cost',
          level: 2,
          points: [
            'Hotel de 4 o 5 estrellas en el centro',
            'Aerolíneas low-cost o tradicionales',
            'Asiento en las 5 primeras filas en vuelos low-cost',
            'Guía con restaurantes locales y traslados desde el aeropuerto',
          ],
        },
        {
          name: 'Lujo',
          level: 3,
          points: [
            'Hotel de 5 estrellas en el centro, con opción de suite',
            'Aerolíneas tradicionales, business o primera bajo petición',
            'Un chófer esperándote al aterrizar',
            'Guía personal y asistencia 24/7 durante el viaje',
          ],
        },
      ],
    },
    roadmap: {
      title: 'Hacia dónde vamos',
      intro: 'De una plataforma de viajes a la plataforma de viajes.',
      now: 'Ahora',
      stages: [
        { when: 'Ahora', title: 'Lanzamiento en vaiving.com', text: 'Acuerdos con aerolíneas y hoteles. Objetivo: nuestros primeros 1.000 Vaivers.' },
        { when: 'Fase 1', title: 'Integración de IA', text: '' },
        { when: 'Fase 2', title: 'Red social', text: '' },
        { when: 'Fase 3', title: 'Blockchain', text: '' },
        { when: 'Futuro', title: 'Por decidir', text: 'Los ingresos se reinvierten en la plataforma a medida que crece.' },
      ],
    },
    cta: { title: '¿Listos para el despegue?', text: 'Los primeros Vaivers tienen un 25% de descuento en su primer viaje.' },
    footer: { rights: 'Vaiving Ltd.', lang: 'Idioma' },
  },
} as const;

export type Copy = (typeof copy)[Lang];

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem('vv-lang');
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    /* storage unavailable */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en';
  return /^(es|ca|gl|eu)/i.test(nav) ? 'es' : 'en';
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem('vv-lang', lang);
  } catch {
    /* storage unavailable */
  }
}

/* ============================================================
   Servicewallah — starting state
   Empty on purpose. Nothing here is made up: the only things
   that exist at the start are the three demo logins, the list
   of services and the list of areas. Every provider, review,
   request and booking is created by whoever uses the site, and
   is saved in that browser only.
   ============================================================ */
(function () {
  const D = (days) => new Date(Date.now() - days * 86400000).toISOString();

  const categories = [
    { id: 'electrician', name: 'Electrician', blurb: 'Wiring, fittings, faults', icon: 'bolt' },
    { id: 'plumber', name: 'Plumber', blurb: 'Leaks, taps, geysers', icon: 'drop' },
    { id: 'ac', name: 'AC service', blurb: 'Service, gas, install', icon: 'snow' },
    { id: 'cleaning', name: 'Home cleaning', blurb: 'Deep clean, sofa, kitchen', icon: 'spark' },
    { id: 'tutor', name: 'Tutor', blurb: 'Maths, science, coding', icon: 'book' },
    { id: 'carpenter', name: 'Carpenter', blurb: 'Furniture, doors, repair', icon: 'hammer' },
    { id: 'painter', name: 'Painter', blurb: 'Rooms, texture, touch-up', icon: 'brush' },
    { id: 'appliance', name: 'Appliance repair', blurb: 'Fridge, washing machine', icon: 'washer' },
    { id: 'pest', name: 'Pest control', blurb: 'Cockroach, termite', icon: 'bug' },
    { id: 'packers', name: 'Packers & movers', blurb: 'Shift, pack, load', icon: 'box' }
  ];

  const areas = ['Adajan', 'Vesu', 'Pal', 'Piplod', 'City Light', 'Katargam', 'Varachha', 'Rander', 'Athwa', 'Bhatar'];

  /* The only profile that exists at the start belongs to the demo
     provider login, so the booking flow can be tried end to end.
     It is empty on purpose: no reviews, no completed jobs, no checks. */
  const providers = [
    {
      id: 'p-demo', name: 'Demo Provider', category: 'electrician', areas: ['Adajan'],
      rate: 200, rateUnit: 'visit', rating: 0, reviewCount: 0, jobsDone: 0, since: 'Dec 2026', color: '#0E5C4A',
      verified: { id: false, police: false, skill: false },
      bio: 'This is the demo provider account, and this profile is empty on purpose. No reviews, no completed jobs and no verification yet. Log in as the provider to accept a booking, or register your own provider account for a profile of your own.',
      skills: ['Electrical work'],
      hours: '9:00 am - 8:00 pm, all days',
      services: [
        { name: 'Electrician visit', price: 200, unit: 'per visit' }
      ],
      isNew: true
    }
  ];

  const users = [
    { id: 'u-admin', name: 'Servicewallah Admin', email: 'admin@servicewallah.demo', password: 'admin123', role: 'admin', phone: '', area: 'Surat', joined: D(0) },
    { id: 'u-customer', name: 'Demo Customer', email: 'aarav@servicewallah.demo', password: 'demo123', role: 'customer', phone: '', area: 'Adajan', joined: D(0) },
    { id: 'u-provider', name: 'Demo Provider', email: 'imran@servicewallah.demo', password: 'demo123', role: 'provider', providerId: 'p-demo', phone: '', area: 'Adajan', joined: D(0) }
  ];

  window.BHAROSA_SEED = {
    version: 7,
    createdAt: new Date().toISOString(),
    categories, areas, providers,
    reviews: [], requests: [], users, bookings: [],
    session: null,
    me: { name: 'Guest', area: 'Adajan' }
  };
})();

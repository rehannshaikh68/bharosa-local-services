/* ============================================================
   Servicewallah — starting state
   Empty on purpose. There are no demo providers, customers,
   reviews, requests or bookings here. Every profile, account
   and booking on the site was created by whoever used it, and
   is saved in that browser only.
   The categories, the areas and the rate card are the platform's
   own lists: each category carries its visiting charge and the
   standard rate for the common jobs, so the price is visible
   before anyone books.
   ============================================================ */
(function () {
  const D = (days) => new Date(Date.now() - days * 86400000).toISOString();

  const categories = [
    {
      id: 'electrician', name: 'Electrician', blurb: 'Wiring, fittings, faults', icon: 'bolt', visit: 199,
      rates: [
        { name: 'Switch / socket replacement', price: 149 },
        { name: 'Fan installation', price: 249 },
        { name: 'MCB replacement', price: 299 },
        { name: 'Wiring, per point', price: 350 },
        { name: 'Inverter repair', price: 499 }
      ]
    },
    {
      id: 'plumber', name: 'Plumbing', blurb: 'Leaks, taps, geysers', icon: 'drop', visit: 199,
      rates: [
        { name: 'Tap repair', price: 149 },
        { name: 'Leak fix', price: 249 },
        { name: 'Toilet repair', price: 349 },
        { name: 'Geyser installation', price: 499 },
        { name: 'New pipeline, per point', price: 450 }
      ]
    },
    {
      id: 'ac', name: 'AC repair', blurb: 'Service, gas, install', icon: 'snow', visit: 299,
      rates: [
        { name: 'Service, split AC', price: 499 },
        { name: 'Gas refill', price: 2500 },
        { name: 'Installation', price: 1499 },
        { name: 'Uninstall', price: 499 },
        { name: 'PCB repair', price: 1200 }
      ]
    },
    {
      id: 'cleaning', name: 'Cleaning', blurb: 'Deep clean, sofa, kitchen', icon: 'spark', visit: 0, visitNote: 'Free estimate',
      rates: [
        { name: 'Full home deep clean, 2BHK', price: 2499 },
        { name: 'Full home deep clean, 3BHK', price: 3499 },
        { name: 'Sofa cleaning, per seat', price: 599 },
        { name: 'Kitchen deep clean', price: 899 },
        { name: 'Bathroom deep clean', price: 499 }
      ]
    },
    {
      id: 'salon', name: 'Salon', blurb: 'Haircut, facial, waxing', icon: 'scissors', visit: 99,
      rates: [
        { name: 'Haircut, men', price: 249 },
        { name: 'Shave', price: 149 },
        { name: 'Facial', price: 599 },
        { name: 'Pedicure', price: 499 },
        { name: 'Waxing, full arms and legs', price: 699 },
        { name: 'Bridal makeup', price: 4999 }
      ]
    },
    {
      id: 'tutor', name: 'Tutor', blurb: 'Maths, science, coding', icon: 'book', visit: 0, visitNote: 'Free first class',
      rates: [
        { name: 'Home tuition, per month', price: 2000 },
        { name: 'Group batch, per month', price: 1200 },
        { name: 'Spoken English, per month', price: 2500 }
      ]
    },
    {
      id: 'carpenter', name: 'Carpenter', blurb: 'Furniture, doors, repair', icon: 'hammer', visit: 199,
      rates: [
        { name: 'Door repair', price: 349 },
        { name: 'Furniture assembly', price: 499 },
        { name: 'Drawer channel fitting', price: 299 },
        { name: 'Modular kitchen, per ft', price: 1200 }
      ]
    },
    {
      id: 'painter', name: 'Painter', blurb: 'Rooms, texture, touch-up', icon: 'brush', visit: 0, visitNote: 'Free estimate',
      rates: [
        { name: 'Single room painting', price: 2500 },
        { name: 'Touch-up', price: 899 },
        { name: 'Texture, per sq ft', price: 45 },
        { name: '2BHK whitewash', price: 4999 }
      ]
    },
    {
      id: 'appliance', name: 'Appliance repair', blurb: 'Fridge, washing machine', icon: 'washer', visit: 249,
      rates: [
        { name: 'Washing machine service', price: 499 },
        { name: 'Fridge repair', price: 599 },
        { name: 'Microwave repair', price: 499 },
        { name: 'Gas stove service', price: 299 }
      ]
    },
    {
      id: 'pest', name: 'Pest control', blurb: 'Cockroach, termite', icon: 'bug', visit: 0, visitNote: 'Free inspection',
      rates: [
        { name: 'Cockroach treatment', price: 899 },
        { name: 'Termite treatment, per sq ft', price: 12 },
        { name: 'Bed bug treatment', price: 1299 },
        { name: 'Rodent control', price: 999 }
      ]
    },
    {
      id: 'packers', name: 'Packers & movers', blurb: 'Shift, pack, load', icon: 'box', visit: 0, visitNote: 'Free survey',
      rates: [
        { name: '1BHK shifting', price: 4999 },
        { name: '2BHK shifting', price: 7999 },
        { name: '3BHK shifting', price: 10999 },
        { name: 'Single item', price: 1499 }
      ]
    }
  ];

  const areas = ['Adajan', 'Vesu', 'Pal', 'Piplod', 'City Light', 'Katargam', 'Varachha', 'Rander', 'Athwa', 'Bhatar'];

  /* No provider profiles at the start. A provider who registers gets one. */
  const providers = [];

  /* One admin account exists so the admin panel can be opened at #/admin.
     It is not offered as a choice on the login page. */
  const users = [
    { id: 'u-admin', name: 'Servicewallah Admin', email: 'admin@servicewallah.demo', password: 'admin123', role: 'admin', phone: '', area: 'Surat', joined: D(0) }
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

/* ============================================================
   Bharosa — demo data
   Times are relative to first load so the demo always looks fresh.
   ============================================================ */
(function () {
  const NOW = Date.now();
  const ago = (mins) => new Date(NOW - mins * 60000).toISOString();
  const ahead = (mins) => new Date(NOW + mins * 60000).toISOString();
  const D = (days) => ago(days * 1440);
  const at = (dayOffset, h, m) => { const d = new Date(); d.setDate(d.getDate() + dayOffset); d.setHours(h, m || 0, 0, 0); return d.toISOString(); };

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

  const providers = [
    {
      id: 'p-imran', name: 'Imran Mansuri', category: 'electrician', areas: ['Adajan', 'Pal', 'Vesu'],
      rate: 249, rateUnit: 'visit', rating: 4.8, reviewCount: 126, jobsDone: 214, since: 'Apr 2023', color: '#0E5C4A',
      verified: { id: true, police: true, skill: true },
      bio: 'Twelve years on wiring and fittings across Adajan and Pal. I carry my own meter and MCB stock, so most faults are fixed on the first visit. No advance, pay when the work is done.',
      skills: ['House wiring', 'Inverter & stabiliser', 'Fan and light fitting', 'MCB / DB work'],
      hours: '9:00 am – 8:00 pm, all days',
      services: [
        { name: 'Fault visit and repair', price: 249, unit: 'per visit' },
        { name: 'Fan or light point fitting', price: 180, unit: 'per point' },
        { name: 'Inverter installation', price: 900, unit: 'per unit' }
      ]
    },
    {
      id: 'p-meera', name: 'Meera Chauhan', category: 'cleaning', areas: ['Vesu', 'Piplod', 'Pal'],
      rate: 899, rateUnit: 'job', rating: 4.9, reviewCount: 203, jobsDone: 341, since: 'Nov 2023', color: '#7A4E8A',
      verified: { id: true, police: true, skill: true },
      bio: 'A four-person team doing deep cleans for flats and small offices. We bring the machines, sofas are shampooed on site, and kitchen degreasing is included, not an add-on.',
      skills: ['Deep clean', 'Sofa shampoo', 'Kitchen degreasing', 'Post-renovation clean'],
      hours: '8:00 am – 6:00 pm, Mon–Sat',
      services: [
        { name: '2BHK deep clean', price: 2400, unit: 'per flat' },
        { name: '3BHK deep clean', price: 3200, unit: 'per flat' },
        { name: 'Sofa shampoo (5 seats)', price: 899, unit: 'per job' }
      ]
    },
    {
      id: 'p-jignesh', name: 'Jignesh Patel', category: 'plumber', areas: ['Katargam', 'Varachha', 'Bhatar'],
      rate: 199, rateUnit: 'visit', rating: 4.6, reviewCount: 88, jobsDone: 156, since: 'Feb 2024', color: '#2C5F8A',
      verified: { id: true, police: true, skill: false },
      bio: 'Leak repairs, tap and geyser fitting. I work evenings after 6 pm on weekdays, which suits most families. Charges are told before I start, not after.',
      skills: ['Leak repair', 'Tap & mixer fitting', 'Geyser install', 'Drain cleaning'],
      hours: '10:00 am – 9:00 pm, all days',
      services: [
        { name: 'Leak check and repair', price: 199, unit: 'per visit' },
        { name: 'Tap / mixer replacement', price: 150, unit: 'per fitting' },
        { name: 'Geyser installation', price: 550, unit: 'per unit' }
      ]
    },
    {
      id: 'p-sana', name: 'Sana Qureshi', category: 'tutor', areas: ['Athwa', 'City Light', 'Rander'],
      rate: 450, rateUnit: 'hour', rating: 4.9, reviewCount: 74, jobsDone: 96, since: 'May 2024', color: '#B4593B',
      verified: { id: true, police: false, skill: true },
      bio: 'B.Sc. Mathematics, teaching Class 8 to 12 for six years. I take a short diagnostic test in the first session and share a four-week plan with the parent. Online or at home in Athwa.',
      skills: ['Maths (Class 8–12)', 'Science (Class 8–10)', 'Board exam prep'],
      hours: '4:00 pm – 9:00 pm, Mon–Sat',
      services: [
        { name: 'One-to-one session', price: 450, unit: 'per hour' },
        { name: 'Class 10 board batch (3 students)', price: 300, unit: 'per hour' }
      ]
    },
    {
      id: 'p-dinesh', name: 'Dinesh Rathod', category: 'ac', areas: ['Rander', 'Adajan', 'Pal'],
      rate: 499, rateUnit: 'service', rating: 4.5, reviewCount: 167, jobsDone: 288, since: 'Aug 2023', color: '#1F6F78',
      verified: { id: true, police: true, skill: true },
      bio: 'Split and window AC service, gas top-up and installation. I show the gas pressure reading before and after, so you know whether the top-up was needed.',
      skills: ['Split AC service', 'Gas top-up', 'Installation & uninstall', 'Cooling faults'],
      hours: '9:00 am – 7:00 pm, all days',
      services: [
        { name: 'Split AC service', price: 499, unit: 'per unit' },
        { name: 'Gas top-up (R32)', price: 1800, unit: 'per unit' },
        { name: 'Installation', price: 1200, unit: 'per unit' }
      ]
    },
    {
      id: 'p-farhan', name: 'Farhan Sheikh', category: 'carpenter', areas: ['Varachha', 'Katargam'],
      rate: 350, rateUnit: 'visit', rating: 4.7, reviewCount: 59, jobsDone: 102, since: 'Jun 2024', color: '#8A6A2F',
      verified: { id: true, police: false, skill: false },
      bio: 'Modular wardrobe repair, door alignment, hinges and channels. I measure and quote before starting, and small jobs are done the same day.',
      skills: ['Wardrobe repair', 'Door alignment', 'Hinges & channels', 'Custom shelves'],
      hours: '10:00 am – 8:00 pm, Mon–Sat',
      services: [
        { name: 'Furniture repair visit', price: 350, unit: 'per visit' },
        { name: 'Hinge / channel replacement', price: 220, unit: 'per piece' }
      ]
    },
    {
      id: 'p-pooja', name: 'Pooja Desai', category: 'painter', areas: ['Pal', 'Vesu', 'Piplod'],
      rate: 22, rateUnit: 'sqft', rating: 4.4, reviewCount: 41, jobsDone: 63, since: 'Mar 2025', color: '#A2557A',
      verified: { id: true, police: true, skill: false },
      bio: 'Interior painting with putty and primer included in the quoted rate. Two-person crew, furniture covered, and a written completion date before the work starts.',
      skills: ['Interior painting', 'Putty & primer', 'Texture finish', 'Touch-up work'],
      hours: '9:00 am – 6:00 pm, Mon–Sat',
      services: [
        { name: 'Interior paint (with putty)', price: 22, unit: 'per sqft' },
        { name: 'Single wall touch-up', price: 900, unit: 'per wall' }
      ]
    },
    {
      id: 'p-arjun', name: 'Arjun Yadav', category: 'appliance', areas: ['Bhatar', 'Adajan', 'Katargam'],
      rate: 299, rateUnit: 'visit', rating: 4.6, reviewCount: 112, jobsDone: 190, since: 'Sep 2023', color: '#3F6B4E',
      verified: { id: true, police: true, skill: true },
      bio: 'Washing machine, fridge and microwave repair. I carry common spares, and if a part needs ordering you get the price before I order it.',
      skills: ['Washing machine', 'Refrigerator', 'Microwave', 'Water purifier'],
      hours: '9:30 am – 8:30 pm, all days',
      services: [
        { name: 'Diagnosis visit', price: 299, unit: 'per visit' },
        { name: 'Washing machine service', price: 650, unit: 'per unit' }
      ]
    },
    {
      id: 'p-nisha', name: 'Nisha Solanki', category: 'pest', areas: ['Adajan', 'Vesu', 'Pal', 'Piplod'],
      rate: 1200, rateUnit: 'treatment', rating: 4.3, reviewCount: 28, jobsDone: 44, since: 'Jun 2025', color: '#6B5A8E',
      verified: { id: true, police: false, skill: false },
      bio: 'Cockroach gel, termite and mosquito treatment for homes. Odourless gel is used in kitchens, and a free re-visit is included if activity returns within 30 days.',
      skills: ['Cockroach gel', 'Termite treatment', 'Mosquito fogging'],
      hours: '8:00 am – 7:00 pm, all days',
      services: [
        { name: '2BHK cockroach treatment', price: 1200, unit: 'per flat' },
        { name: 'Termite treatment', price: 3200, unit: 'per flat' }
      ]
    },
    {
      id: 'p-ravi', name: 'Ravi Bhoi', category: 'packers', areas: ['Adajan', 'Vesu', 'Pal', 'Piplod', 'City Light', 'Katargam', 'Varachha', 'Rander', 'Athwa', 'Bhatar'],
      rate: 2400, rateUnit: 'shift', rating: 4.2, reviewCount: 35, jobsDone: 58, since: 'Aug 2025', color: '#5C6B7A',
      verified: { id: true, police: false, skill: false },
      bio: 'Local shifting within Surat: packing material, loading and one tempo. Fragile items are bubble-wrapped on site. The quote depends on floors and lift availability.',
      skills: ['Local shifting', 'Packing', 'Loading & unloading'],
      hours: '7:00 am – 8:00 pm, all days',
      services: [
        { name: '1BHK local shift', price: 2400, unit: 'per shift' },
        { name: '2BHK local shift', price: 3600, unit: 'per shift' }
      ]
    },
    {
      id: 'p-kiran', name: 'Kiran Makwana', category: 'electrician', areas: ['Adajan', 'Rander'],
      rate: 199, rateUnit: 'visit', rating: 4.9, reviewCount: 9, jobsDone: 12, since: 'Nov 2025', color: '#2F6D5A',
      verified: { id: true, police: false, skill: true },
      bio: 'New on Bharosa, five years with a contractor before this. Small jobs, switchboards and fan points are my main work. Trying to build a record here, so I quote honestly.',
      skills: ['Switchboard repair', 'Fan point', 'Light fitting'],
      hours: '10:00 am – 8:00 pm, all days',
      services: [
        { name: 'Fault visit and repair', price: 199, unit: 'per visit' },
        { name: 'Switchboard replacement', price: 260, unit: 'per board' }
      ]
    },
    {
      id: 'p-salim', name: 'Salim Ansari', category: 'cleaning', areas: ['Katargam', 'Varachha', 'Bhatar'],
      rate: 549, rateUnit: 'job', rating: 4.5, reviewCount: 63, jobsDone: 118, since: 'Dec 2024', color: '#7B6A3A',
      verified: { id: true, police: true, skill: false },
      bio: 'Sofa and mattress shampooing, kitchen and bathroom deep clean. Two people, four hours for a 2BHK. No machine rental added to the bill.',
      skills: ['Sofa shampoo', 'Mattress clean', 'Kitchen deep clean'],
      hours: '8:00 am – 7:00 pm, all days',
      services: [
        { name: 'Sofa shampoo (5 seats)', price: 549, unit: 'per job' },
        { name: 'Kitchen deep clean', price: 799, unit: 'per kitchen' }
      ]
    }
  ];

  const reviews = [
    { id: 'r1', providerId: 'p-imran', by: 'Rohit M.', rating: 5, at: D(9), text: 'Fan was sparking at the regulator. Imran found a loose neutral in the DB, fixed it in twenty minutes and did not charge for the second fan point. Explained what caused it.', tags: ['On time', 'Fair price', 'Explained clearly'] },
    { id: 'r2', providerId: 'p-imran', by: 'Priya S.', rating: 5, at: D(26), text: 'Third time I have called him for the shop. Comes with his own material and the bill matches the quote.', tags: ['Fair price', 'Repeat customer'] },
    { id: 'r3', providerId: 'p-imran', by: 'Nadeem A.', rating: 4, at: D(41), text: 'Good work on the inverter wiring. Reached about half an hour after the slot, but messaged first.', tags: ['Good work'] },
    { id: 'r4', providerId: 'p-meera', by: 'Kavita R.', rating: 5, at: D(5), text: 'They moved every bit of furniture, cleaned under the beds and put it all back. Kitchen chimney degreasing was included and it shows.', tags: ['Thorough', 'Polite'] },
    { id: 'r5', providerId: 'p-meera', by: 'Harsh V.', rating: 5, at: D(18), text: 'Booked for a post-renovation clean. Cement dust from the window sills was the real test and they got it out.', tags: ['Thorough'] },
    { id: 'r6', providerId: 'p-meera', by: 'Fatima Z.', rating: 4, at: D(33), text: 'Clean work, but they asked for a bucket and water from our flat. Not a problem, just good to know in advance.', tags: ['Clean work'] },
    { id: 'r7', providerId: 'p-jignesh', by: 'Aarav S.', rating: 5, at: D(12), text: 'Came at 6:30 for a leaking tap, replaced the washer and checked the other two taps in the bathroom without asking extra.', tags: ['On time', 'Fair price'] },
    { id: 'r8', providerId: 'p-jignesh', by: 'Manan D.', rating: 4, at: D(29), text: 'Fixed the leak. Had to come back next day for a spare part, but did not charge for the second visit.', tags: ['Fair price'] },
    { id: 'r9', providerId: 'p-jignesh', by: 'Sonal P.', rating: 3, at: D(52), text: 'Work is fine but timing slipped by a day twice.', tags: ['Late'] },
    { id: 'r10', providerId: 'p-sana', by: 'Mehul T.', rating: 5, at: D(7), text: 'My daughter went from 58 to 74 in maths in one term. The weekly test sheet she sends on WhatsApp is what made the difference.', tags: ['Great teacher', 'Punctual'] },
    { id: 'r11', providerId: 'p-sana', by: 'Rukhsar B.', rating: 5, at: D(21), text: 'She did a diagnostic test first and told us honestly that two sessions a week were enough, instead of selling more.', tags: ['Honest'] },
    { id: 'r12', providerId: 'p-dinesh', by: 'Vipul J.', rating: 4, at: D(16), text: 'Good service. Quoted a gas top-up but checked the pressure first and said it was not needed. Saved me 1,800.', tags: ['Honest'] },
    { id: 'r13', providerId: 'p-dinesh', by: 'Anjali M.', rating: 4, at: D(30), text: 'Installation was neat. Came the next morning rather than same day.', tags: ['Clean work'] },
    { id: 'r14', providerId: 'p-farhan', by: 'Zainab H.', rating: 5, at: D(23), text: 'Made a small shelf to fit an odd corner. Measured, quoted, and came back with it cut to size.', tags: ['Good work'] },
    { id: 'r15', providerId: 'p-farhan', by: 'Dilip C.', rating: 4, at: D(44), text: 'Work was good. He does not carry channel stock, so a second visit was needed.', tags: ['Good work'] },
    { id: 'r16', providerId: 'p-pooja', by: 'Sneha D.', rating: 5, at: D(19), text: 'Two rooms painted, furniture covered properly, and the finish line between wall and ceiling is sharp.', tags: ['Clean work', 'On time'] },
    { id: 'r17', providerId: 'p-arjun', by: 'Bhavik S.', rating: 5, at: D(6), text: 'Washing machine was not draining. He found a sock in the filter, cleared it and did not charge for a part since there was none.', tags: ['Honest', 'On time'] },
    { id: 'r18', providerId: 'p-arjun', by: 'Reena G.', rating: 4, at: D(27), text: 'Fridge is cooling again. The compressor part took three days to arrive, but he kept me updated.', tags: ['Explained clearly'] },
    { id: 'r19', providerId: 'p-nisha', by: 'Paresh N.', rating: 4, at: D(11), text: 'Cockroach gel worked within a week. Second visit after 25 days found nothing.', tags: ['Worked'] },
    { id: 'r20', providerId: 'p-ravi', by: 'Nirav P.', rating: 4, at: D(14), text: 'Shifted a 1BHK within Surat. Two boys worked fast and nothing broke. Tempo was arranged by them.', tags: ['On time'] },
    { id: 'r21', providerId: 'p-ravi', by: 'Sujata M.', rating: 3, at: D(39), text: 'Packing was thin on the kitchen crockery, one bowl broke. They paid 200 back without an argument.', tags: ['Careless packing'] },
    { id: 'r22', providerId: 'p-kiran', by: 'Yash B.', rating: 5, at: D(3), text: 'Called for a dead switchboard. He came in fifteen minutes, replaced two switches and cleaned the board. Charged only for the visit.', tags: ['Fast', 'Fair price'] },
    { id: 'r23', providerId: 'p-salim', by: 'Kishan V.', rating: 5, at: D(9), text: 'Sofa looks new after shampooing. He did the mattress at the same visit for a small extra.', tags: ['Thorough', 'Polite'] }
  ];

  const requests = [
    {
      id: 'req-1', title: 'Two ceiling fans stopped working after a power cut', category: 'electrician', area: 'Adajan',
      desc: 'Both fans in the hall and bedroom stopped the same evening as a short power cut. The regulator switch does nothing. Need someone who can check the wiring, not just the fans.',
      budget: 600, when: at(1, 10, 0), created: ago(190), status: 'open', by: 'Aarav S.'
    },
    {
      id: 'req-2', title: 'Deep clean of a 2BHK before guests arrive', category: 'cleaning', area: 'Vesu',
      desc: 'Two bedrooms, hall, kitchen and two bathrooms. Sofa needs shampooing too. Furniture can be moved by the team, and there is a lift.',
      budget: 2500, when: at(1, 9, 0), created: ago(120), status: 'open', by: 'Aarav S.'
    },
    {
      id: 'req-3', title: 'Fridge cools but the freezer ices up in two days', category: 'appliance', area: 'Bhatar',
      desc: 'Double-door fridge. Cooling is fine, but ice forms on the back panel within two days and water drips into the lower compartment.',
      budget: 800, when: at(1, 16, 0), created: ago(75), status: 'open', by: 'Meera K.'
    },
    {
      id: 'req-4', title: 'Maths tutor for Class 10, three days a week', category: 'tutor', area: 'Athwa',
      desc: 'Board year. Looking for three sessions a week at home, preferably evening. Need someone who gives a weekly test.',
      budget: 1200, when: at(2, 18, 30), created: ago(320), status: 'open', by: 'Nilesh P.'
    },
    {
      id: 'req-5', title: 'Wardrobe door hanging off its hinges', category: 'carpenter', area: 'Adajan',
      desc: 'Two hinges broken on a sliding wardrobe door. The door is off the track and leaning against the wall.',
      budget: 500, when: at(-1, 17, 0), created: ago(2880), status: 'completed', by: 'Aarav S.'
    },
    {
      id: 'req-6', title: 'AC service for two split units', category: 'ac', area: 'Adajan',
      desc: 'Two 1.5 ton split units, one year old. Regular service before summer. Both are in bedrooms.',
      budget: 1000, when: at(-4, 11, 0), created: ago(8640), status: 'completed', by: 'Aarav S.'
    }
  ];

  /* ---------------- accounts (demo login) ---------------- */
  const customers = [
    { id: 'u-aarav', name: 'Aarav Shah', email: 'aarav@bharosa.demo', password: 'demo123', role: 'customer', phone: '+91 98250 11223', area: 'Adajan', joined: D(40) },
    { id: 'u-priya', name: 'Priya Desai', email: 'priya@bharosa.demo', password: 'demo123', role: 'customer', phone: '+91 98795 33445', area: 'Vesu', joined: D(26) },
    { id: 'u-nilesh', name: 'Nilesh Patel', email: 'nilesh@bharosa.demo', password: 'demo123', role: 'customer', phone: '+91 99042 77881', area: 'Athwa', joined: D(12) }
  ];

  const providerLogins = providers.map((p, i) => ({
    id: 'u-' + p.id,
    name: p.name,
    email: p.name.split(' ')[0].toLowerCase() + '@bharosa.demo',
    password: 'demo123',
    role: 'provider',
    providerId: p.id,
    phone: '+91 98' + (250 + i * 7) + ' ' + String(11000 + i * 373).slice(-5),
    area: p.areas[0],
    joined: p.since
  }));

  const admin = { id: 'u-admin', name: 'Bharosa Admin', email: 'admin@bharosa.demo', password: 'admin123', role: 'admin', phone: '+91 26100 10001', area: 'Surat', joined: D(300) };

  const users = [admin].concat(customers, providerLogins);

  /* ---------------- bookings ---------------- */
  const bookings = [
    {
      id: 'bk-1042', customerId: 'u-aarav', customerName: 'Aarav Shah', customerPhone: '+91 98250 11223',
      providerId: 'p-imran', providerName: 'Imran Mansuri', service: 'Fault visit and repair', amount: 249,
      when: at(1, 10, 0), address: 'B-402, Silver Heights, Adajan',
      notes: 'Two fans stopped after a power cut and the regulator does nothing.', status: 'pending', createdAt: ago(95)
    },
    {
      id: 'bk-1041', customerId: 'u-priya', customerName: 'Priya Desai', customerPhone: '+91 98795 33445',
      providerId: 'p-meera', providerName: 'Meera Chauhan', service: '2BHK deep clean', amount: 2400,
      when: at(1, 9, 0), address: 'A-1203, Green Vista, Vesu',
      notes: 'Before guests arrive. Sofa also needs shampooing.', status: 'accepted', createdAt: ago(240)
    },
    {
      id: 'bk-1040', customerId: 'u-nilesh', customerName: 'Nilesh Patel', customerPhone: '+91 99042 77881',
      providerId: 'p-dinesh', providerName: 'Dinesh Rathod', service: 'Split AC service', amount: 998,
      when: at(0, 17, 0), address: '7, Shanti Row House, Athwa',
      notes: 'Two 1.5 ton units, one year old.', status: 'accepted', createdAt: ago(420)
    },
    {
      id: 'bk-1039', customerId: 'u-nilesh', customerName: 'Nilesh Patel', customerPhone: '+91 99042 77881',
      providerId: 'p-jignesh', providerName: 'Jignesh Patel', service: 'Leak check and repair', amount: 199,
      when: at(-1, 19, 0), address: '7, Shanti Row House, Athwa',
      notes: 'Leak under the kitchen sink, drip is steady.', status: 'completed', createdAt: ago(1500)
    },
    {
      id: 'bk-1038', customerId: 'u-aarav', customerName: 'Aarav Shah', customerPhone: '+91 98250 11223',
      providerId: 'p-kiran', providerName: 'Kiran Makwana', service: 'Switchboard replacement', amount: 260,
      when: at(-2, 11, 0), address: 'B-402, Silver Heights, Adajan',
      notes: 'Switchboard near the main door sparked once.', status: 'completed', createdAt: ago(2900)
    },
    {
      id: 'bk-1037', customerId: 'u-priya', customerName: 'Priya Desai', customerPhone: '+91 98795 33445',
      providerId: 'p-farhan', providerName: 'Farhan Sheikh', service: 'Furniture repair visit', amount: 350,
      when: at(2, 12, 0), address: 'A-1203, Green Vista, Vesu',
      notes: 'Wardrobe door off its track.', status: 'rejected', createdAt: ago(620)
    }
  ];

  window.BHAROSA_SEED = {
    version: 6,
    createdAt: new Date(NOW).toISOString(),
    categories, areas, providers, reviews, requests, users, bookings,
    session: null,
    me: { name: 'Aarav Shah', area: 'Adajan' }
  };
})();

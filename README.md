# Servicewallah - Har kaam bharose ke saath

Servicewallah is a local services and trust demo for Surat: provider profiles with ratings, reviews and verification checks, a request board, and a booking flow with customer, provider and admin accounts.

The board starts empty on purpose. Nothing is seeded except the three demo logins, so every provider, request, review and booking you see was created in that browser by whoever used the site.

## Pages
- `#/` home with services and provider profiles
- `#/providers` provider list with filters
- `#/provider/p-demo` provider profile with rating, reviews and verification checks
- `#/request` post a request, `#/requests` request board
- `#/login` and `#/signup` accounts (customer, provider, admin)
- `#/book/p-demo` book a provider
- `#/bookings` customer bookings, `#/dashboard` provider desk, `#/admin` admin panel

## Demo accounts
- customer: aarav@servicewallah.demo / demo123
- provider: imran@servicewallah.demo / demo123
- admin: admin@servicewallah.demo / admin123

The provider demo account owns the only profile that exists at the start (`p-demo`), so the flow can be tried end to end: log in as the customer, book that profile, log in as the provider and accept, then open the admin panel.

Everything is stored in the browser's localStorage. No backend, no real payments.

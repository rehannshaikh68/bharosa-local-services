# Servicewallah - Har kaam bharose ke saath

Servicewallah is a local services and trust demo for Surat: provider profiles with ratings, reviews and verification checks, a request board, and a booking flow with customer and provider accounts plus an admin panel.

The site starts empty on purpose. There are no demo providers, customers, reviews, requests or bookings in the code, so every profile and booking you see was created in that browser by whoever used the site. The only things the code ships with are the service categories, the area list and one admin login.

## Pages
- `#/` home with services and provider profiles
- `#/providers` provider list with filters
- `#/provider/<id>` provider profile with rating, reviews and verification checks
- `#/request` post a request, `#/requests` request board
- `#/login` and `#/signup` accounts (customer or provider)
- `#/book/<id>` book a provider
- `#/bookings` customer bookings, `#/dashboard` provider desk
- `#/admin` admin panel (admin account only)

## Getting started
1. Open `#/signup` and create a provider account (choose the Provider role).
2. Open `#/signup` again in a private window and create a customer account.
3. Log in as the customer, open the provider profile and book it.
4. Log in as the provider to accept the booking; it then shows in the admin panel.

The login page offers only Customer and Provider. The admin panel is not listed there: sign in with the admin account (`admin@servicewallah.demo` / `admin123`) and the admin panel opens at `#/admin`.

Everything is stored in the browser's localStorage. No backend, no real payments.

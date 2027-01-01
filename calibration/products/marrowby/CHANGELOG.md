# Changelog

## 2.7.0 (2026-12-08)

- Database migrations up to this release squashed into `migrations/001_initial.sql`.
- The vaccination follow-up is no longer sent if the animal has any upcoming appointment. Before, only vaccination appointments counted.
- Owner sign-in links now open a page with a **Sign in** button, so link checkers in email programs no longer use the link up.

## 2.6.0 (2026-10-13)

- Owners can have up to 2 upcoming online bookings for each animal (was 1).
- Import accepts an `owner_phone` column and uses UK mobile numbers in it as the owner's mobile.

## 2.5.0 (2026-07-21)

- Sending reminders on Sundays is now optional, and off by default.
- The Reminders page shows reminders not sent because the monthly text limit was reached.

## 2.4.0 (2026-04-02)

- Monthly text spending limit, with email used instead once it's reached.
- Curly quotes, long dashes and "…" in reminder wording are replaced with plain versions before sending, so texts stay at the 160-character rate.

## 2.3.0 (2026-01-19)

- Files can be shared with owners.
- File storage raised to 20 GB per practice (was 5 GB).

## 2.2.0 (2025-11-03)

- Marking an animal as deceased cancels its future appointments and all its planned reminders.
- Deceased animals no longer appear on owner pages.

## 2.1.0 (2025-09-15)

- Appointment reminders can be sent 48 hours before as well as 24.
- Support access: practices can let us look at their records for 72 hours.

## 2.0.0 (2025-06-30)

- Online booking for owners.
- Owners sign in with a one-time link by text or email. Owner passwords have been removed.

## 1.2.0 (2025-04-14)

- Owner pages: owners can see vaccinations, weights and appointments.

## 1.0.0 (2025-01-13)

- First release: diary, animal records, appointment and vaccination reminders by text and email, and CSV import.

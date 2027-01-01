# Getting started

This guide is for whoever sets Marrowby up at the practice. You need the admin login you created at sign-up. Allow about an hour. You can stop at any point and come back later.

**Nothing goes to owners until you switch it on.** Reminders stay off until step 7, and online booking stays off until step 8.

## 1. Practice details

Go to **Settings → Practice** and check the name, address and phone number. These are what owners see on their page and in reminders.

Set your **text sender name**. This is the name owners see at the top of a text from you. It can be up to 11 letters, numbers and spaces, with no punctuation and at least one letter, for example `ExampleVets`. Owners can't reply to a text sent under a name.

## 2. Staff

Go to **Settings → Staff → Add person** and enter each person's name and email address. We email each of them a link so they can set their own password. A password needs at least 12 characters.

- Tick **Sees appointments** for anyone who needs a column in the diary. Each of these people counts as a clinician for the price: £55 a month covers 2 clinicians, and each extra one is £20, up to 6.
- Tick **Admin** for anyone allowed to change settings, import, export and manage billing. We suggest two admins, so you're never locked out.
- Tick **Takes online bookings** for clinicians whose free time owners may book online.

You can have up to 15 logins. When someone leaves, use **Disable**. Their name stays on the notes and appointments they wrote.

If someone enters a wrong password 10 times in a row, their login locks for 15 minutes. An admin can reset their password at any time from **Settings → Staff**.

## 3. Working hours

In **Settings → Working hours**, give each clinician one or more periods for each day, for example 08:30–12:30 and 14:00–18:30. A gap between periods, such as lunch, can't be booked online. Staff can still book into it by hand.

For one-off changes such as leave, a surgery list or training, use **Diary → Block time**.

In **Settings → Diary**, choose whether appointments can start every 5, 10 or 15 minutes. The setting starts at 10 minutes.

## 4. Appointment types

In **Settings → Appointment types**, add each kind of appointment with its length, anywhere from 5 minutes to 4 hours. Examples: *Consultation, 15 min*, *Vaccination, 10 min*, *Nurse clinic, 20 min*, *Dental, 2 hours*.

Tick **Owners can book online** only for the types you're happy for owners to book without speaking to you first. Vaccinations, nurse clinics and nail clips are common choices. Many practices prefer to hear about a poorly animal on the phone first.

## 5. Import clients and animals

You can add owners and animals by hand. If you have more than a handful, import them from a spreadsheet instead.

1. Export a spreadsheet of clients and animals from your old system, or make one.
2. Give the columns the names below. Only the first three are required, and columns can be in any order. Any other columns are ignored.
3. Save it as **CSV UTF-8**. In Excel this is under *File → Save As*. Plain "CSV" in Excel can mangle £ signs and accented names.
4. Go to **Settings → Import** and choose the file.

| Column | Required | What to put in it |
|---|---|---|
| `owner_name` | yes | e.g. `Sam Jones` |
| `animal_name` | yes | e.g. `Biscuit` |
| `species` | yes | e.g. `Dog`, `Cat`, `Rabbit` |
| `owner_mobile` | | UK mobile, in any usual format: `07700 900123`, `+44 7700 900123` |
| `owner_phone` | | Any phone number. If it's a UK mobile and `owner_mobile` is empty, it is used as the mobile. |
| `owner_email` | | |
| `owner_address` | | |
| `breed` | | |
| `sex` | | `F`, `M`, `female`, `male` or empty |
| `neutered` | | `yes`, `no`, `y`, `n` or empty |
| `date_of_birth` | | `DD/MM/YYYY` or `YYYY-MM-DD` |
| `microchip` | | 15 digits; spaces are removed |
| `vaccine` | | Vaccine name, e.g. `DHPPi+L4` |
| `vaccine_given` | | Date given, `DD/MM/YYYY` or `YYYY-MM-DD` |
| `vaccine_due` | | Date due, `DD/MM/YYYY` or `YYYY-MM-DD` |

One row is one animal. If an owner has three animals, use three rows with the same owner details. If an animal has had more than one vaccine, repeat its row with the same owner and animal name, and Marrowby joins the rows together.

Owners are matched by mobile number first, then by email address, both within the file and against owners already in Marrowby. You can run the same file twice without creating duplicates for owners who have a mobile or an email address. Owners with neither are matched only within the file, by name and address.

**If any row has a problem, nothing is imported.** You get a list of the problems by line number, for example *"Line 212: date_of_birth '31/02/2019' isn't a real date"*. Fix them in the spreadsheet and import again. One file can have up to 20,000 rows and be up to 25 MB.

Import doesn't bring in old clinical notes or appointment history. You can attach old records to an animal as files (PDFs, for example).

## 6. Check a few records

Open **Clients** and search for three or four animals you know well. Check their owners' phone numbers and the vaccination due dates. Reminders are worked out from the due dates, so it's worth getting these right before the next step.

## 7. Switch on reminders

Read [Reminders and text messages](reminders.md) first. In **Settings → Reminders**:

- choose appointment reminders 24 hours before, 48 hours before, or not at all
- leave vaccination reminders on or turn them off
- check the wording of each message
- set your monthly text limit (it starts at £30)
- tick **Switch on reminders**

**When you first switch on,** owners of animals with a vaccination due in the next four weeks get their first reminder at the next sending time. Vaccinations that became due in the past week get their follow-up a week after the due date. Vaccinations that were due more than a week ago don't get a reminder.

The **Reminders** page lists everything planned for the next 7 days. If a reminder shouldn't go out, press **Don't send** next to it.

## 8. Switch on online booking

In **Settings → Online booking**, choose:

- the shortest notice an owner can book with (1 to 72 hours, starts at 2)
- how far ahead owners can book (7 to 60 days, starts at 60)
- how late an owner can cancel (0 to 72 hours before the appointment, starts at 24)

Then tick **Switch on online booking**. Your owner page is at `https://app.marrowby.co.uk/p/` followed by your booking code. Put it on your website and your receipts. The standard reminder texts already include it. [What owners see](owner-portal.md) explains what owners can and can't do there.

## 9. Before your trial ends

Add payment details in **Settings → Billing** before day 30. If the trial ends without them, the account becomes read-only. You can still sign in and export everything for 90 days, but you can't book, and reminders and owner pages stop.

## Need a hand?

Email support@marrowby.co.uk. We can book a free 30-minute call and go through setup with you on a shared screen.

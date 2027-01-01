# Reminders and text messages

Marrowby sends three kinds of reminder to owners.

| Reminder | When it goes |
|---|---|
| Appointment | 24 or 48 hours before the appointment, as you choose, or not at all |
| Vaccination due | 4 weeks before the due date, at 10am |
| Vaccination follow-up | 1 week after the due date, at 10am, but only if the vaccination hasn't been recorded and the animal has no upcoming appointment |

That means at most two reminders for each vaccination due.

Reminders are off when you start. You switch them on in **Settings → Reminders**.

## Sending hours

Reminders go out only between **9am and 7pm UK time, Monday to Saturday**. If you want them sent on Sundays too, tick **Also send on Sundays** in **Settings → Reminders**.

When a reminder would fall outside these hours:

- it waits until 9am on the next sending day.
- for an appointment reminder, if waiting would leave less than 3 hours before the appointment, it goes at 6pm on the previous sending day instead.

*Example:* an appointment is on Monday at 10am, you send reminders 24 hours before, and Sundays are off. The reminder would be due on Sunday at 10am, which isn't a sending day. Monday at 9am would be only 1 hour before the appointment. So the reminder goes on Saturday at 6pm.

**Appointments booked at short notice.** Sometimes an appointment is booked after the time its reminder would have gone. In that case the reminder goes at the next sending time, as long as that is at least 3 hours before the appointment. Otherwise no reminder is sent.

## Text or email

Each reminder goes **one** way, never both:

1. **By text**, if all of these are true:
   - texts are switched on for your practice
   - the owner has a UK mobile number on their record
   - texts are turned on for that owner
   - you are within your monthly text limit
2. Otherwise **by email**, if the owner has an email address and emails are turned on for them.
3. Otherwise it isn't sent. The Reminders page shows it as *No way to contact*.

Texts come from your text sender name (**Settings → Practice**). Owners can't reply to it, and replies reach nobody. That's why the standard wording says so and gives your phone number.

## What texts cost

Each message part costs **5p + VAT**. How many parts a text needs depends on its length and the characters in it:

| Text | Parts | Cost before VAT |
|---|---|---|
| Up to 160 plain characters | 1 | 5p |
| 161 to 306 plain characters | 2 | 10p |
| 307 to 459 plain characters | 3 | 15p |
| With an emoji or certain other characters: up to 70 characters | 1 | 5p |
| With an emoji or certain other characters: 71 to 134 characters | 2 | 10p |

*Plain characters* are the letters A to Z, numbers, ordinary punctuation and a few accented letters (é, è, ü, ö, ñ and some others). Each of these characters counts as two: € [ ] { } ^ ~ | \

Emoji, and letters such as ç, ş or ł, put the **whole** message on the 70-character rate.

Marrowby replaces curly quotes (’ “ ”), long dashes (– —) and the "…" character with plain versions before sending. This stops text pasted from Word from moving a reminder onto the dearer rate. It can't do the same for emoji.

On the wording screen, each message shows how many parts it needs with sample details filled in. Names and dates vary in length, so a message close to 160 characters may use two parts for some owners. The standard appointment text is usually one part. A long practice name or animal name can make it two.

Texts that send owners their sign-in link are free. Online booking confirmations go by email, not by text.

## Monthly text limit

You set this in **Settings → Reminders → Monthly text limit**. It starts at **£30 + VAT**.

Once this month's texts reach the limit, the remaining reminders go by email wherever the owner has an email address. Reminders that can't go by email are marked *Over text limit* on the Reminders page. **They are not sent later**, so phone those owners if it matters. The limit starts again on the 1st of each month.

During the free trial, the first 200 message parts are free. After that, reminders go by email until the trial ends.

## Wording

You can change the wording of each text and email in **Settings → Reminders → Wording**. These placeholders are filled in for each owner:

| Placeholder | Becomes |
|---|---|
| `{animal}` | The animal's name |
| `{owner}` | The owner's name |
| `{practice}` | Your practice name |
| `{phone}` | Your practice phone number |
| `{date}` | The appointment date, or the vaccination due date, e.g. *Tue 4 Mar* |
| `{time}` | The appointment time, e.g. *09:30* (appointment reminders only) |
| `{vaccine}` | The vaccine name (vaccination reminders only) |
| `{link}` | Your owner page |

These are the standard texts:

> {animal} has an appointment at {practice} on {date} at {time}. To cancel: {link} or {phone}. Replies are not read.

> {animal} is due a {vaccine} vaccination on {date}. Book at {link} or call {practice} on {phone}. Replies are not read.

> {animal}'s {vaccine} vaccination was due on {date}. Book at {link} or call {practice} on {phone}. Replies are not read.

## What stops a reminder

These things stop a reminder:

- **The animal is marked as deceased.** Its future appointments and all its planned reminders are cancelled at once.
- **The appointment is cancelled or marked as did not attend.** The reminder isn't sent. If the appointment is moved, the reminder is re-timed.
- **A newer dose of the same vaccine is recorded.** Neither the reminder nor the follow-up is sent. Vaccines are matched by name exactly as written, so use the same name every time, ideally by picking it from the list.
- **The owner has turned reminders off**, on their own page or because you did it on their record.
- **The owner is archived.**
- **You have switched reminders off for the practice.** Planned reminders wait. When you switch back on, they go at the next sending time, unless they no longer apply.

## The Reminders page

The Reminders page shows what is planned for the next 7 days and what was sent in the last 30 days. Each reminder has one of these statuses:

- **Planned**: it will go at the time shown. Press **Don't send** to stop it.
- **Sent by text** or **Sent by email**.
- **Not sent**, with the reason, for example *Animal deceased* or *No way to contact*.
- **Over text limit**: see above.
- **Failed**: the text or email service turned it down, usually because of a wrong number or address. Failed reminders aren't tried again. Check the owner's details.

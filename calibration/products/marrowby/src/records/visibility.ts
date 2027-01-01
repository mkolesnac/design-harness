import { limits } from '../config.js';
import type { Sql } from '../db.js';

// Everything an owner can see about their animals comes through this file. Nothing else
// in src/portal/ reads animals, clinical_notes or attachments.
//
// Every column is listed by name. Don't use `select *` here: a column added to a table
// later must not reach owners unless someone decides it should.
//
// Owners see, for each of their own animals that isn't marked deceased:
//   details, weights, vaccinations, appointments (upcoming and the last 2 years, without
//   staff notes or who booked), and notes and files a member of staff ticked "Share with owner".
// A shared note that has been corrected is replaced by its correction, and only the
// correction is shown (if it is also shared).

export interface OwnerAnimalSummary {
  id: string;
  name: string;
  species: string;
}

export interface OwnerAnimalRecord {
  animal: {
    id: string;
    name: string;
    species: string;
    breed: string | null;
    sex: 'female' | 'male' | 'unknown';
    neutered: boolean | null;
    dateOfBirth: string | null;
    microchip: string | null;
  };
  weights: { kg: string; recordedOn: string }[];
  vaccinations: { product: string; givenOn: string; dueOn: string | null }[];
  appointments: { id: string; startsAt: Date; typeName: string; clinicianName: string; status: string }[];
  notes: { body: string; createdAt: Date; authorName: string }[];
  files: { id: string; filename: string; createdAt: Date }[];
}

export async function ownerAnimals(sql: Sql, practiceId: string, clientId: string): Promise<OwnerAnimalSummary[]> {
  return sql<OwnerAnimalSummary[]>`
    select id, name, species from animals
    where practice_id = ${practiceId} and client_id = ${clientId} and deceased_on is null
    order by name`;
}

export async function ownerRecord(sql: Sql, practiceId: string, clientId: string, animalId: string): Promise<OwnerAnimalRecord | null> {
  const [animal] = await sql<OwnerAnimalRecord['animal'][]>`
    select id, name, species, breed, sex, neutered, date_of_birth::text, microchip
    from animals
    where id = ${animalId} and practice_id = ${practiceId} and client_id = ${clientId} and deceased_on is null`;
  if (!animal) return null;

  const weights = await sql<OwnerAnimalRecord['weights']>`
    select kg::text, recorded_on::text from weights
    where practice_id = ${practiceId} and animal_id = ${animal.id}
    order by recorded_on desc`;

  const vaccinations = await sql<OwnerAnimalRecord['vaccinations']>`
    select product, given_on::text, due_on::text from vaccinations
    where practice_id = ${practiceId} and animal_id = ${animal.id}
    order by given_on desc`;

  const appointments = await sql<OwnerAnimalRecord['appointments']>`
    select a.id, a.starts_at, t.name as type_name, s.name as clinician_name, a.status
    from appointments a
    join appointment_types t on t.id = a.type_id
    join staff s on s.id = a.clinician_id
    where a.practice_id = ${practiceId} and a.animal_id = ${animal.id}
      and a.status <> 'cancelled'
      and a.starts_at > now() - make_interval(years => ${limits.ownerHistoryYears})
    order by a.starts_at desc`;

  const notes = await sql<OwnerAnimalRecord['notes']>`
    select n.body, n.created_at, s.name as author_name
    from clinical_notes n join staff s on s.id = n.author_id
    where n.practice_id = ${practiceId} and n.animal_id = ${animal.id} and n.shared_with_owner
      and not exists (select 1 from clinical_notes c where c.replaces_note_id = n.id)
    order by n.created_at desc`;

  const files = await sql<OwnerAnimalRecord['files']>`
    select id, filename, created_at from attachments
    where practice_id = ${practiceId} and animal_id = ${animal.id} and shared_with_owner
    order by created_at desc`;

  return { animal, weights, vaccinations, appointments, notes, files };
}

/** A shared file on one of this owner's living animals, or null. */
export async function ownerFile(sql: Sql, practiceId: string, clientId: string, fileId: string) {
  const [file] = await sql<{ filename: string; contentType: string; storageKey: string }[]>`
    select f.filename, f.content_type, f.storage_key
    from attachments f join animals a on a.id = f.animal_id
    where f.id = ${fileId} and f.practice_id = ${practiceId} and f.shared_with_owner
      and a.client_id = ${clientId} and a.deceased_on is null`;
  return file ?? null;
}

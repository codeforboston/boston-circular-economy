[**Boston Circular Economy — API Reference**](../../../README.md)

***

[Boston Circular Economy — API Reference](../../../modules.md) / server/src/data/events.seed

# server/src/data/events.seed

## Type Aliases

### EventSeed

```ts
type EventSeed = object;
```

Defined in: server/src/data/events.seed.ts:44

Seed events for the events endpoint (S6.1).

Store decision: a seed file, not a dev.db table. dev.db is the ETL
locations/services source of truth; a table would mix sample rows into
that dataset and change its sha. A seed module is bundled by esbuild
into dist/index.js, so the endpoint works from the production build
path (replit:start) as well as dev. When a real approved event source
exists, this seed is replaced by a table or an upstream feed — a story
for then, not now.

What is recorded, and where it comes from:
- The name "Fixit Clinic" is the only event fact the Figma read
  records (harness-map/FIGMA-READ-2026-11-05.md: the Repair search
  results FREE section lists Fixit Clinic, and a Fixit Clinic event
  page exists). No date, time, or venue is recorded anywhere in the
  Figma read or the redesign docs, so those fields are null — never
  a guessed date (redesign draft-pages.md §8: "Never a guessed
  date").
- Fee "free" comes from the same Figma FREE section.
- `what_happens` and `what_to_bring` are the standing Fixit Clinic
  page copy from files/redesign/draft-pages.md §8, not Figma event
  data. They describe what a Fixit Clinic is, not a dated event.
- No Fixit Clinic row exists in dev.db (204 locations checked), so
  `location_id` is null.

Every event here is a placeholder, marked `is_sample: true` in the
data, in the code, and in the UI that renders it (S6.2). A
placeholder must never be presented as a real event.

S6.3 adds a second seed row, "Sample Fixit Clinic" (id 2), a dated
sample whose date and venue exist only so the registration flow can
be tried end to end. The one real-named event, Fixit Clinic, has no
date and offers no registration (draft-pages.md §8/§10), so a flow
verified only against it could never be submitted. The sample row
carries the word "Sample" in its own name as well as `is_sample`,
`sample_note`, and `source: 'placeholder'`, so the marking travels
in the data, the response, and the UI. Its date is a Saturday in
the launch month (July 10, 2027) and its venue is a made-up
"Sample Community Hall" — neither is a real event, and the
sample note says so in plain words.

#### Properties

##### id

```ts
id: number;
```

Defined in: server/src/data/events.seed.ts:45

##### name

```ts
name: string;
```

Defined in: server/src/data/events.seed.ts:46

##### date

```ts
date: string | null;
```

Defined in: server/src/data/events.seed.ts:48

ISO date (YYYY-MM-DD), or null when no date is listed yet.

##### start\_time

```ts
start_time: string | null;
```

Defined in: server/src/data/events.seed.ts:50

24-hour start/end times (HH:MM), or null when no time is listed yet.

##### end\_time

```ts
end_time: string | null;
```

Defined in: server/src/data/events.seed.ts:51

##### venue\_name

```ts
venue_name: string | null;
```

Defined in: server/src/data/events.seed.ts:53

Venue, or null when no venue is listed yet.

##### street

```ts
street: string | null;
```

Defined in: server/src/data/events.seed.ts:54

##### city

```ts
city: string | null;
```

Defined in: server/src/data/events.seed.ts:55

##### state

```ts
state: string | null;
```

Defined in: server/src/data/events.seed.ts:56

##### postcode

```ts
postcode: string | null;
```

Defined in: server/src/data/events.seed.ts:57

##### fee

```ts
fee: "free" | "paid";
```

Defined in: server/src/data/events.seed.ts:59

'free' | 'paid' — from the Figma FREE section for Fixit Clinic.

##### fee\_coverage

```ts
fee_coverage: string;
```

Defined in: server/src/data/events.seed.ts:61

Plain words on what the fee covers.

##### what\_happens

```ts
what_happens: string[];
```

Defined in: server/src/data/events.seed.ts:63

What happens at the event (design copy, draft-pages.md §8).

##### what\_to\_bring

```ts
what_to_bring: string[];
```

Defined in: server/src/data/events.seed.ts:65

What to bring (design copy, draft-pages.md §8).

##### booking\_required

```ts
booking_required: boolean | null;
```

Defined in: server/src/data/events.seed.ts:67

Whether booking is needed; null when the source does not say.

##### registration\_open

```ts
registration_open: boolean;
```

Defined in: server/src/data/events.seed.ts:72

False while no date is listed: draft-pages.md §8/§10 — an event
with no date offers no registration form.

##### contact\_phone

```ts
contact_phone: string | null;
```

Defined in: server/src/data/events.seed.ts:73

##### contact\_website

```ts
contact_website: string | null;
```

Defined in: server/src/data/events.seed.ts:74

##### travel\_notes

```ts
travel_notes: string | null;
```

Defined in: server/src/data/events.seed.ts:75

##### location\_id

```ts
location_id: number | null;
```

Defined in: server/src/data/events.seed.ts:77

Linked locations row, or null when the event has no location row.

##### is\_sample

```ts
is_sample: boolean;
```

Defined in: server/src/data/events.seed.ts:79

Always true for seed rows: sample data, never a real event.

##### sample\_note

```ts
sample_note: string;
```

Defined in: server/src/data/events.seed.ts:81

Plain words on why this row is sample data.

##### source

```ts
source: "placeholder";
```

Defined in: server/src/data/events.seed.ts:83

Where the row came from: 'placeholder' until a real source exists.

## Variables

### SEED\_EVENTS

```ts
const SEED_EVENTS: EventSeed[];
```

Defined in: server/src/data/events.seed.ts:86

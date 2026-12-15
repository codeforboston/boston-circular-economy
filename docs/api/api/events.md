[**Boston Circular Economy — API Reference**](../README.md)

***

[Boston Circular Economy — API Reference](../modules.md) / api/events

# api/events

Events API resource for Boston Circular Economy.

## Interfaces

### Client

#### EventItem

Defined in: client/src/lib/api/events.ts:16

One event, as the server returns it (S6.1). Every event carries
`is_sample` and `sample_note`: the seed is sample data until a real
approved source replaces it. Date, time, and venue are null when the
source lists none — the pages say so in plain words instead of
showing a guessed date.

##### Properties

###### id

```ts
id: number;
```

Defined in: client/src/lib/api/events.ts:17

###### name

```ts
name: string;
```

Defined in: client/src/lib/api/events.ts:18

###### date

```ts
date: string;
```

Defined in: client/src/lib/api/events.ts:19

###### start\_time

```ts
start_time: string;
```

Defined in: client/src/lib/api/events.ts:20

###### end\_time

```ts
end_time: string;
```

Defined in: client/src/lib/api/events.ts:21

###### venue\_name

```ts
venue_name: string;
```

Defined in: client/src/lib/api/events.ts:22

###### street

```ts
street: string;
```

Defined in: client/src/lib/api/events.ts:23

###### city

```ts
city: string;
```

Defined in: client/src/lib/api/events.ts:24

###### state

```ts
state: string;
```

Defined in: client/src/lib/api/events.ts:25

###### postcode

```ts
postcode: string;
```

Defined in: client/src/lib/api/events.ts:26

###### fee

```ts
fee: "free" | "paid";
```

Defined in: client/src/lib/api/events.ts:27

###### fee\_coverage

```ts
fee_coverage: string;
```

Defined in: client/src/lib/api/events.ts:28

###### what\_happens

```ts
what_happens: string[];
```

Defined in: client/src/lib/api/events.ts:29

###### what\_to\_bring

```ts
what_to_bring: string[];
```

Defined in: client/src/lib/api/events.ts:30

###### booking\_required

```ts
booking_required: boolean;
```

Defined in: client/src/lib/api/events.ts:31

###### registration\_open

```ts
registration_open: boolean;
```

Defined in: client/src/lib/api/events.ts:32

###### contact\_phone

```ts
contact_phone: string;
```

Defined in: client/src/lib/api/events.ts:33

###### contact\_website

```ts
contact_website: string;
```

Defined in: client/src/lib/api/events.ts:34

###### travel\_notes

```ts
travel_notes: string;
```

Defined in: client/src/lib/api/events.ts:35

###### location\_id

```ts
location_id: number;
```

Defined in: client/src/lib/api/events.ts:36

###### is\_sample

```ts
is_sample: boolean;
```

Defined in: client/src/lib/api/events.ts:37

###### sample\_note

```ts
sample_note: string;
```

Defined in: client/src/lib/api/events.ts:38

###### source

```ts
source: "placeholder";
```

Defined in: client/src/lib/api/events.ts:39

## Functions

### Client

#### getEvents()

```ts
function getEvents(): Promise<{
  data: EventItem[];
  meta: {
     page: number;
     limit: number;
     total: number;
  };
}>;
```

Defined in: client/src/lib/api/events.ts:49

Fetches the upcoming events list from GET /api/v1/events.

##### Returns

`Promise`\<\{
  `data`: [`EventItem`](#eventitem)[];
  `meta`: \{
     `page`: `number`;
     `limit`: `number`;
     `total`: `number`;
  \};
\}\>

A promise that resolves to the events and paging metadata.

##### Example

```ts
const { data } = await getEvents();
```

***

#### getEvent()

```ts
function getEvent(id): Promise<{
  data: EventItem;
}>;
```

Defined in: client/src/lib/api/events.ts:64

Fetches one event by id from GET /api/v1/events/:id.

##### Parameters

###### id

`number`

The event id.

##### Returns

`Promise`\<\{
  `data`: [`EventItem`](#eventitem);
\}\>

A promise that resolves to the event.

##### Example

```ts
const { data } = await getEvent(1);
```

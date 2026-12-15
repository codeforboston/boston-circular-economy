[**Boston Circular Economy — API Reference**](README.md)

***

[Boston Circular Economy — API Reference](modules.md) / business.types

# business.types

Business Domain Types

## Interfaces

### Types

#### BusinessAnalytics

Defined in: [client/src/lib/types/business.types.ts:75](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L75)

Aggregated engagement and impact analytics for a verified business profile.

##### Properties

###### totalViews

```ts
totalViews: number;
```

Defined in: [client/src/lib/types/business.types.ts:76](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L76)

###### viewsThisWeek

```ts
viewsThisWeek: number;
```

Defined in: [client/src/lib/types/business.types.ts:77](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L77)

###### totalActivitiesLogged

```ts
totalActivitiesLogged: number;
```

Defined in: [client/src/lib/types/business.types.ts:78](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L78)

###### totalRsvps

```ts
totalRsvps: number;
```

Defined in: [client/src/lib/types/business.types.ts:79](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L79)

###### totalEndorsements

```ts
totalEndorsements: number;
```

Defined in: [client/src/lib/types/business.types.ts:80](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L80)

###### topActivity

```ts
topActivity: string;
```

Defined in: [client/src/lib/types/business.types.ts:81](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L81)

***

#### VolunteerSignup

Defined in: [client/src/lib/types/business.types.ts:146](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L146)

Represents a user's sign-up for a volunteer slot.

##### Properties

###### userId

```ts
userId: string;
```

Defined in: [client/src/lib/types/business.types.ts:147](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L147)

###### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/business.types.ts:148](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L148)

###### checkedIn

```ts
checkedIn: boolean;
```

Defined in: [client/src/lib/types/business.types.ts:149](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L149)

###### signedUpAt

```ts
signedUpAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:150](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L150)

### Other

#### BusinessClaim

Defined in: [client/src/lib/types/business.types.ts:36](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L36)

Business claim — heavyweight entity for claim submission + admin review.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/business.types.ts:37](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L37)

###### userId

```ts
userId: string;
```

Defined in: [client/src/lib/types/business.types.ts:38](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L38)

###### locationId

```ts
locationId: number;
```

Defined in: [client/src/lib/types/business.types.ts:39](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L39)

###### locationName

```ts
locationName: string;
```

Defined in: [client/src/lib/types/business.types.ts:40](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L40)

###### status

```ts
status: ClaimStatus;
```

Defined in: [client/src/lib/types/business.types.ts:41](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L41)

###### method

```ts
method: VerificationMethod;
```

Defined in: [client/src/lib/types/business.types.ts:42](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L42)

###### evidenceUrl?

```ts
optional evidenceUrl?: string;
```

Defined in: [client/src/lib/types/business.types.ts:43](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L43)

###### reviewedBy?

```ts
optional reviewedBy?: string;
```

Defined in: [client/src/lib/types/business.types.ts:45](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L45)

Admin review fields

###### reviewedAt?

```ts
optional reviewedAt?: string;
```

Defined in: [client/src/lib/types/business.types.ts:46](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L46)

###### reviewNotes?

```ts
optional reviewNotes?: string;
```

Defined in: [client/src/lib/types/business.types.ts:47](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L47)

###### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:48](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L48)

***

#### BusinessProfile

Defined in: [client/src/lib/types/business.types.ts:55](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L55)

Business profile — heavyweight entity for verified business owners.
Extends their user profile with location management data.

##### Properties

###### userId

```ts
userId: string;
```

Defined in: [client/src/lib/types/business.types.ts:56](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L56)

###### locationId

```ts
locationId: number;
```

Defined in: [client/src/lib/types/business.types.ts:57](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L57)

###### locationName

```ts
locationName: string;
```

Defined in: [client/src/lib/types/business.types.ts:58](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L58)

###### claimId

```ts
claimId: string;
```

Defined in: [client/src/lib/types/business.types.ts:59](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L59)

###### verifiedAt

```ts
verifiedAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:60](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L60)

###### description?

```ts
optional description?: string;
```

Defined in: [client/src/lib/types/business.types.ts:62](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L62)

Editable business info

###### phone?

```ts
optional phone?: string;
```

Defined in: [client/src/lib/types/business.types.ts:63](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L63)

###### website?

```ts
optional website?: string;
```

Defined in: [client/src/lib/types/business.types.ts:64](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L64)

###### openingHours?

```ts
optional openingHours?: string;
```

Defined in: [client/src/lib/types/business.types.ts:65](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L65)

###### photos

```ts
photos: string[];
```

Defined in: [client/src/lib/types/business.types.ts:66](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L66)

###### analytics

```ts
analytics: BusinessAnalytics;
```

Defined in: [client/src/lib/types/business.types.ts:68](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L68)

Analytics (server-aggregated)

***

#### BusinessEvent

Defined in: [client/src/lib/types/business.types.ts:87](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L87)

Event — heavyweight entity for business-hosted events.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/business.types.ts:88](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L88)

###### locationId

```ts
locationId: number;
```

Defined in: [client/src/lib/types/business.types.ts:89](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L89)

###### locationName

```ts
locationName: string;
```

Defined in: [client/src/lib/types/business.types.ts:90](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L90)

###### createdBy

```ts
createdBy: string;
```

Defined in: [client/src/lib/types/business.types.ts:91](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L91)

###### title

```ts
title: string;
```

Defined in: [client/src/lib/types/business.types.ts:92](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L92)

###### description

```ts
description: string;
```

Defined in: [client/src/lib/types/business.types.ts:93](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L93)

###### startsAt

```ts
startsAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:94](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L94)

###### endsAt

```ts
endsAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:95](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L95)

###### capacity?

```ts
optional capacity?: number;
```

Defined in: [client/src/lib/types/business.types.ts:96](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L96)

###### rsvpCount

```ts
rsvpCount: number;
```

Defined in: [client/src/lib/types/business.types.ts:97](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L97)

###### status

```ts
status: EventStatus;
```

Defined in: [client/src/lib/types/business.types.ts:98](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L98)

###### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:99](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L99)

***

#### EventRsvp

Defined in: [client/src/lib/types/business.types.ts:105](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L105)

Event RSVP — lightweight link entity.

##### Properties

###### eventId

```ts
eventId: string;
```

Defined in: [client/src/lib/types/business.types.ts:106](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L106)

###### userId

```ts
userId: string;
```

Defined in: [client/src/lib/types/business.types.ts:107](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L107)

###### displayName

```ts
displayName: string;
```

Defined in: [client/src/lib/types/business.types.ts:108](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L108)

###### status

```ts
status: RsvpStatus;
```

Defined in: [client/src/lib/types/business.types.ts:109](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L109)

###### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:110](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L110)

***

#### BusinessPromotion

Defined in: [client/src/lib/types/business.types.ts:116](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L116)

Promotion — heavyweight entity for time-bound business offers.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/business.types.ts:117](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L117)

###### locationId

```ts
locationId: number;
```

Defined in: [client/src/lib/types/business.types.ts:118](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L118)

###### locationName

```ts
locationName: string;
```

Defined in: [client/src/lib/types/business.types.ts:119](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L119)

###### createdBy

```ts
createdBy: string;
```

Defined in: [client/src/lib/types/business.types.ts:120](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L120)

###### title

```ts
title: string;
```

Defined in: [client/src/lib/types/business.types.ts:121](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L121)

###### description

```ts
description: string;
```

Defined in: [client/src/lib/types/business.types.ts:122](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L122)

###### startsAt

```ts
startsAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:123](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L123)

###### expiresAt

```ts
expiresAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:124](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L124)

###### isActive

```ts
isActive: boolean;
```

Defined in: [client/src/lib/types/business.types.ts:125](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L125)

###### createdAt

```ts
createdAt: string;
```

Defined in: [client/src/lib/types/business.types.ts:126](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L126)

***

#### VolunteerSlot

Defined in: [client/src/lib/types/business.types.ts:132](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L132)

Volunteer slot — heavyweight entity for community coordination.

##### Properties

###### id

```ts
id: string;
```

Defined in: [client/src/lib/types/business.types.ts:133](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L133)

###### eventId

```ts
eventId: string;
```

Defined in: [client/src/lib/types/business.types.ts:134](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L134)

###### title

```ts
title: string;
```

Defined in: [client/src/lib/types/business.types.ts:135](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L135)

###### description

```ts
description: string;
```

Defined in: [client/src/lib/types/business.types.ts:136](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L136)

###### spotsTotal

```ts
spotsTotal: number;
```

Defined in: [client/src/lib/types/business.types.ts:137](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L137)

###### spotsFilled

```ts
spotsFilled: number;
```

Defined in: [client/src/lib/types/business.types.ts:138](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L138)

###### signups

```ts
signups: VolunteerSignup[];
```

Defined in: [client/src/lib/types/business.types.ts:139](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L139)

## Type Aliases

### Types

#### VerificationMethod

```ts
type VerificationMethod = "email_domain" | "document" | "phone" | "gmb_link";
```

Defined in: [client/src/lib/types/business.types.ts:16](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L16)

Allowed methods for verifying a business claim.

***

#### ClaimStatus

```ts
type ClaimStatus = "pending" | "approved" | "rejected";
```

Defined in: [client/src/lib/types/business.types.ts:21](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L21)

Represents the approval status of a business claim.

***

#### EventStatus

```ts
type EventStatus = "draft" | "published" | "cancelled" | "completed";
```

Defined in: [client/src/lib/types/business.types.ts:26](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L26)

Represents the lifecycle status of a business-hosted event.

***

#### RsvpStatus

```ts
type RsvpStatus = "going" | "maybe" | "cancelled";
```

Defined in: [client/src/lib/types/business.types.ts:31](https://github.com/hwillGIT/boston-circular-economy/blob/c454a921594b0e9a6c3d5a71a7aa8244cd06d40d/client/src/lib/types/business.types.ts#L31)

Represents a user's response to an event RSVP.

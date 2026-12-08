
import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/decide/repair/')({
  component: RepairPage,
})

const REPAIR_METHODS = [
  {
    value: 'diy',
    title: 'Repair it yourself.',
  },
  {
    value: 'professional',
    title: 'Repair it by someone else.',
  },
] as const

const PRIORITIES = [
  { value: 'cost', label: 'Saving money.' },
  { value: 'time', label: 'Saving time.' },
] as const

type RepairMethod = (typeof REPAIR_METHODS)[number]['value']
type Priority = (typeof PRIORITIES)[number]['value']

function RepairPage() {
  const [repairMethod, setRepairMethod] =
    useState<RepairMethod>('professional')

  const [priority, setPriority] =
    useState<Priority>('time')

  const [travelMethod, setTravelMethod] = useState('Walking')
  const [location, setLocation] = useState('02134 - Allston, CA')
  const [distance, setDistance] = useState('1')

  return (
    <main style={{ maxWidth: '40rem', margin: '0 auto', padding: '1rem' }}>
      <header>
        <h1>HELP YOU DECIDE</h1>

        <p>
          We help you decide to repair, reuse, and recycle your items.
        </p>
      </header>

      <section>
        <h2>REPAIR SERVICES</h2>

        <p>Your item: Winter coat</p>

        <p>
          Based on what you selected, we recommend you repair your item.
        </p>

        <HowToRepair
          value={repairMethod}
          onChange={setRepairMethod}
        />

        <WhatMatters
          value={priority}
          onChange={setPriority}
        />

        <HowFar
          travelMethod={travelMethod}
          onTravelMethodChange={setTravelMethod}
          location={location}
          onLocationChange={setLocation}
          distance={distance}
          onDistanceChange={setDistance}
        />
      </section>
    </main>
  )
}

// 1. How do you want to repair it?
type HowToRepairProps = {
  value: RepairMethod
  onChange: (value: RepairMethod) => void
}

function HowToRepair({ value, onChange }: HowToRepairProps) {
  return (
    <fieldset>
      <legend>1. How do you want to repair it? *</legend>

      {REPAIR_METHODS.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name="repair-method"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.title}
        </label>
      ))}
    </fieldset>
  )
}

// 2. What matters most to you?
type WhatMattersProps = {
  value: Priority
  onChange: (value: Priority) => void
}

function WhatMatters({ value, onChange }: WhatMattersProps) {
  return (
    <fieldset>
      <legend>2. What matters most to you? *</legend>

      {PRIORITIES.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name="priority"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}

// 3. How far do you want to go?
type HowFarProps = {
  travelMethod: string
  onTravelMethodChange: (value: string) => void
  location: string
  onLocationChange: (value: string) => void
  distance: string
  onDistanceChange: (value: string) => void
}

function HowFar({
  travelMethod,
  onTravelMethodChange,
  location,
  onLocationChange,
  distance,
  onDistanceChange,
}: HowFarProps) {
  return (
    <fieldset>
      <legend>3. How far do you want to go? *</legend>

      <div>
        <label htmlFor="travel-method">
          GETTING THERE BY
        </label>

        <select
          id="travel-method"
          value={travelMethod}
          onChange={(e) => onTravelMethodChange(e.target.value)}
        >
          <option value="Walking">Walking</option>
        </select>
      </div>

      <div>
        <label htmlFor="location">
          ZIP CODE / CITY
        </label>

        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="distance">
          DISTANCE
        </label>

        <select
          id="distance"
          value={distance}
          onChange={(e) => onDistanceChange(e.target.value)}
        >
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="5">5</option>
          <option value="10">10</option>
          <option value="15">15</option>
          <option value="20">20</option>
        </select>

        <span> Miles</span>
      </div>
    </fieldset>
  )
}

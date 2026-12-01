import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/decide/repair/')({
  component: RepairPage,
})

// TODO: confirm option wording against the Figma designs.
const REPAIR_METHODS = [
  {
    value: 'professional',
    title: 'Have it repaired for me',
    description: 'Find a repair shop or service provider to fix my item.',
  },
  {
    value: 'diy',
    title: 'Repair it myself',
    description: 'Find a repair café, workshop, or class to learn how.',
  },
] as const

const PRIORITIES = [
  { value: 'cost', label: 'Keeping the cost low.' },
  { value: 'speed', label: 'Getting it back quickly.' },
  { value: 'quality', label: 'High-quality, long-lasting repair.' },
  { value: 'convenience', label: 'Convenient location and hours.' },
] as const

type RepairMethod = (typeof REPAIR_METHODS)[number]['value']
type Priority = (typeof PRIORITIES)[number]['value']

// Top-level page component: owns the state for all three input fields.
function RepairPage() {
  const [repairMethod, setRepairMethod] = useState<RepairMethod | null>(null)
  const [priority, setPriority] = useState<Priority | null>(null)
  const [distance, setDistance] = useState('5')

  return (
    <main style={{ maxWidth: '40rem', margin: '0 auto', padding: '1rem' }}>
      <h1>Repair services</h1>
      <HowToRepair value={repairMethod} onChange={setRepairMethod} />
      <WhatMatters value={priority} onChange={setPriority} />
      <HowFar value={distance} onChange={setDistance} />
    </main>
  )
}

const fieldsetStyle = { marginTop: '1.5rem', padding: '1rem' }
const optionStyle = { display: 'block', marginTop: '0.5rem' }

// 1. How do you want to repair it?
type HowToRepairProps = {
  value: RepairMethod | null
  onChange: (value: RepairMethod) => void
}

function HowToRepair({ value, onChange }: HowToRepairProps) {
  return (
    <fieldset style={fieldsetStyle}>
      <legend>1. How do you want to repair it?</legend>
      {REPAIR_METHODS.map((option) => (
        <label key={option.value} style={optionStyle}>
          <input
            type="radio"
            name="repair-method"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />{' '}
          <strong>{option.title}</strong>
          <span style={{ display: 'block', marginLeft: '1.5rem' }}>
            {option.description}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

// 2. What matters most to you?
type WhatMattersProps = {
  value: Priority | null
  onChange: (value: Priority) => void
}

function WhatMatters({ value, onChange }: WhatMattersProps) {
  return (
    <fieldset style={fieldsetStyle}>
      <legend>2. What matters most to you?</legend>
      {PRIORITIES.map((option) => (
        <label key={option.value} style={optionStyle}>
          <input
            type="radio"
            name="priority"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />{' '}
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}

// 3. How far do you want to go?
type HowFarProps = {
  value: string
  onChange: (value: string) => void
}

function HowFar({ value, onChange }: HowFarProps) {
  return (
    <fieldset style={fieldsetStyle}>
      <legend>3. How far do you want to go?</legend>
      <label htmlFor="repair-distance" style={optionStyle}>
        Distance{' '}
        <input
          id="repair-distance"
          type="number"
          min="1"
          max="100"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ width: '5rem' }}
        />{' '}
        miles
      </label>
    </fieldset>
  )
}

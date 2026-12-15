// src/data/advisoryCouncil.js
// Single source of truth for the Founding College Coach Advisory Council.
// Replace placeholder seat fields as Founding Council coaches complete onboarding.

export const ADVISORY_COUNCIL_META = {
  contactEmail: 'support@rushlineratings.com',
  mandate: [
    'Review laser-timed combine protocols and positional drill benchmarks',
    'Advise on recruiting film standards that match real college evaluation workflows',
    'Guide parent-moderated communication rules and division eligibility clarity',
  ],
};

export const ADVISORY_COUNCIL_MEMBERS = [
  {
    id: 'founding-seat-ncaa-d1',
    name: 'Founding Council Seat 01',
    monogram: 'D1',
    title: 'Head Women’s Flag Football Coach',
    school: 'NCAA Division I Program — Founding Seat',
    division: 'NCAA D1',
    focusArea: 'Combine Timing Standards & D1 Athletic Benchmarks',
    quote:
      'Founding NCAA Division I coach bio, program affiliation, and scouting note will publish upon seat confirmation.',
    status: 'founding_placeholder',
  },
  {
    id: 'founding-seat-naia',
    name: 'Founding Council Seat 02',
    monogram: 'NAIA',
    title: 'Head Women’s Flag Football Coach',
    school: 'NAIA Championship Program — Founding Seat',
    division: 'NAIA',
    focusArea: 'Scholarship Roster Building & NAIA Recruiting Pathways',
    quote:
      'Founding NAIA coach bio, program affiliation, and recruiting perspective will publish upon seat confirmation.',
    status: 'founding_placeholder',
  },
  {
    id: 'founding-seat-ncaa-d2',
    name: 'Founding Council Seat 03',
    monogram: 'D2',
    title: 'Head Women’s Flag Football Coach',
    school: 'NCAA Division II Program — Founding Seat',
    division: 'NCAA D2',
    focusArea: 'Game Film Evaluation & Multi-Sport Athlete Projection',
    quote:
      'Founding NCAA Division II coach bio, program affiliation, and film evaluation note will publish upon seat confirmation.',
    status: 'founding_placeholder',
  },
  {
    id: 'founding-seat-ncaa-d3',
    name: 'Founding Council Seat 04',
    monogram: 'D3',
    title: 'Head Women’s Flag Football Coach',
    school: 'NCAA Division III Program — Founding Seat',
    division: 'NCAA D3',
    focusArea: 'Academic Fit, Parent Compliance & Recruiting Ethics',
    quote:
      'Founding NCAA Division III coach bio, program affiliation, and family guidance note will publish upon seat confirmation.',
    status: 'founding_placeholder',
  },
];

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Gig, Mix } from './types';

export const GIGS_DATA: Gig[] = [
  {
    id: 'gig-1',
    date: '2026-05-30',
    month: 'MAY',
    day: '30',
    time: '23:59 - 05:00',
    venue: 'MNROY Club',
    city: 'Roma Norte, CDMX',
    eventType: 'Warehouse Deep Live',
    eventName: 'MNROY Underground Showcase',
    status: 'limited-tickets',
    ticketLink: '#book'
  },
  {
    id: 'gig-2',
    date: '2026-06-05',
    month: 'JUN',
    day: '05',
    time: '23:00 - 04:30',
    venue: 'Looloo Studio',
    city: 'Juárez, CDMX',
    eventType: 'Hard Techno/Acid Set',
    eventName: 'Neon Pulse Acid Night',
    status: 'upcoming',
    ticketLink: '#book'
  },
  {
    id: 'gig-3',
    date: '2026-06-12',
    month: 'JUN',
    day: '12',
    time: '22:00 - 03:00',
    venue: 'Leonor Club',
    city: 'Condesa, CDMX',
    eventType: 'Melodic House Vinyl Set',
    eventName: 'Midnight Romance Vinyl Set',
    status: 'upcoming',
    ticketLink: '#book'
  },
  {
    id: 'gig-4',
    date: '2026-06-19',
    month: 'JUN',
    day: '19',
    time: '20:00 - 02:00',
    venue: 'Departamento',
    city: 'Roma CDMX',
    eventType: 'Tech House Rooftop',
    eventName: 'Chinatown Social Club Roof Session',
    status: 'limited-tickets',
    ticketLink: '#book'
  },
  {
    id: 'gig-5',
    date: '2026-06-26',
    month: 'JUN',
    day: '26',
    time: '22:30 - 05:00',
    venue: 'Bar Oriente',
    city: 'Roma Norte, CDMX',
    eventType: 'Hybrid Live & CDJ Set',
    eventName: 'Oriente Neon Sessions',
    status: 'upcoming',
    ticketLink: '#book'
  },
  {
    id: 'gig-6',
    date: '2026-07-03',
    month: 'JUL',
    day: '03',
    time: '21:00 - 04:00',
    venue: 'Foro Indie Rocks!',
    city: 'Roma CDMX',
    eventType: 'Industrial Techno Rave',
    eventName: 'Subway Sonic Overload v.4',
    status: 'upcoming',
    ticketLink: '#book'
  },
  {
    id: 'gig-7',
    date: '2026-07-11',
    month: 'JUL',
    day: '11',
    time: '22:00 - 06:00',
    venue: 'La Santanera',
    city: 'Playa del Carmen, MX',
    eventType: 'Tropical Melodic Techno',
    eventName: 'Playa Sunset to Sunrise Set',
    status: 'upcoming',
    ticketLink: '#book'
  },
  {
    id: 'gig-8',
    date: '2026-07-18',
    month: 'JUL',
    day: '18',
    time: '18:00 - 24:00',
    venue: 'EDC Mexico Warm-up',
    city: 'Polanco Arena, CDMX',
    eventType: 'Festival Special Mainstage',
    eventName: 'Electric Carnival Pre-Party',
    status: 'upcoming',
    ticketLink: '#book'
  }
];

export const MIXES_DATA: Mix[] = [
  {
    id: 'mix-1',
    title: 'CDMX Warehouse Session Vol. 4',
    duration: '48:24',
    genre: 'Minimal House & Acid House',
    plays: '14,242',
    releaseDate: 'May 2026',
    description: 'A dark, brooding warehouse mix filled with deep baseline modulation and high-hat sequences recorded live in a CDMX industrial space.'
  },
  {
    id: 'mix-2',
    title: 'Sunset Condesa Melodic Set',
    duration: '52:10',
    genre: 'Melodic House & Techno',
    plays: '8,920',
    releaseDate: 'April 2026',
    description: 'Lush synthesized pads, warm organic percussion, and uplifting progressive arrangements perfect for golden hour rooftop vibes.'
  },
  {
    id: 'mix-3',
    title: 'Neon Midnight Tulum Special',
    duration: '39:45',
    genre: 'Peak-Time Driving Techno',
    plays: '22,540',
    releaseDate: 'March 2026',
    description: 'Hypnotic modular sounds, rolling baselines, and heavy warehouse kicks representing the nocturnal energy of Quintana Roo.'
  },
  {
    id: 'mix-4',
    title: 'CDMX Boiler Room Unofficial Tape',
    duration: '1:01:15',
    genre: 'Hardgroove & Detroit Techno',
    plays: '31,104',
    releaseDate: 'Jan 2026',
    description: 'High-speed percussive grooves, raw atmospheric synths, and retro vocals that capture the authentic CDMX sweat-box underground.'
  }
];

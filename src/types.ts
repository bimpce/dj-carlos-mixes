/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Gig {
  id: string;
  date: string;
  month: string;
  day: string;
  time: string;
  venue: string;
  city: string;
  eventType: string; // e.g. Club Set, Festival Headline, Secret Rave
  status: 'upcoming' | 'sold-out' | 'limited-tickets';
  ticketLink?: string;
  eventName: string;
}

export interface Mix {
  id: string;
  title: string;
  duration: string;
  genre: string;
  plays: string;
  releaseDate: string;
  soundPath?: string;
  description: string;
}

export interface BookingForm {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  venueName: string;
  city: string;
  eventType: string;
  message: string;
  expectedGuests: string;
}

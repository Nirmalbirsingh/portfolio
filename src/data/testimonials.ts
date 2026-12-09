// Real client quotes only. The Testimonials section stays hidden until this
// list has at least one entry, so nothing placeholder ever goes live.
//
// Example entry (replace with a real quote, used with the client's permission):
// {
//   quote: 'Customers tell us they found us on Google and ordered from their phone.',
//   name: 'First Last',
//   role: 'Owner, Business name',
//   href: 'https://their-site.ca/', // optional
// },

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  href?: string;
}

export const testimonials: Testimonial[] = [];

// The one writer of the plans and their prices (site/CLAUDE.md → „Writers and their
// contracts"). Read by the pricing page's cards; changes with the product facts'
// „Plans and price"; the site's test holds every page that shows a price to it.
export const plans = [
  { name: 'Monthly', price: '$12 a month', includes: 'Unlimited clients and invoices.' },
  { name: 'Yearly', price: '$120 a year', includes: 'Everything in Monthly, two months free.' },
];

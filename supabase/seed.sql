-- Optional starter categories. Safe to run more than once.
-- No sample products are seeded: product names, prices and specifications
-- must come from the administrator, not from placeholder data.

insert into public.categories (name, slug, description) values
  ('Audio', 'audio', 'Earbuds, headphones and speakers.'),
  ('Desk Setup', 'desk-setup', 'Things that make a workspace better to sit at.'),
  ('Phone Accessories', 'phone-accessories', 'Chargers, cases, stands and cables.'),
  ('Smart Home', 'smart-home', 'Small upgrades for a more convenient home.'),
  ('Everyday Carry', 'everyday-carry', 'Useful things that fit in a bag or pocket.')
on conflict (slug) do nothing;

-- =====================================================================
--  Starter content (example rows that match the placeholder text on the site).
--  Run this ONCE, after schema.sql. Replace the examples later in the admin page.
--  Running it a second time adds the rows again, so run it only once.
-- =====================================================================

insert into public.practice_areas (name_en, name_bn, sort_order) values
  ('Criminal cases',            'ফৌজদারি মামলা',            10),
  ('Civil cases',               'দেওয়ানি মামলা',            20),
  ('Land and property',         'ভূমি ও সম্পত্তি',           30),
  ('Family law',                'পারিবারিক আইন',            40),
  ('Cheque dishonour (NI Act)', 'চেক ডিজঅনার (এনআই অ্যাক্ট)', 50),
  ('Writ petitions',            'রিট আবেদন',               60),
  ('Legal notices and drafting','আইনি নোটিশ ও দলিল প্রস্তুত', 70);

insert into public.roles (period_en, period_bn, title_en, title_bn, organisation_en, organisation_bn, sort_order) values
  ('2024 – present', '২০২৪ – বর্তমান', 'Your current position',           'আপনার বর্তমান পদ',                'Organisation or court',            'প্রতিষ্ঠান বা আদালত',             10),
  ('2022 – present', '২০২২ – বর্তমান', 'Another role or committee post',  'অন্য কোনো দায়িত্ব বা কমিটির পদ', 'Association name',                  'সংগঠনের নাম',                    20),
  ('2020',           '২০২০',           'Founder, your organisation',      'প্রতিষ্ঠাতা, আপনার প্রতিষ্ঠান',    'What it does in one line',         'প্রতিষ্ঠানটি কী করে তা এক লাইনে',  30);

insert into public.awards (year_en, year_bn, name_en, name_bn, description_en, description_bn, sort_order) values
  ('2023', '২০২৩', 'Award name', 'পুরস্কারের নাম', 'Who gave it and why.', 'কে দিয়েছে এবং কেন।', 10),
  ('2021', '২০২১', 'Award name', 'পুরস্কারের নাম', 'Who gave it and why.', 'কে দিয়েছে এবং কেন।', 20),
  ('2019', '২০১৯', 'Award name', 'পুরস্কারের নাম', 'Who gave it and why.', 'কে দিয়েছে এবং কেন।', 30);

insert into public.videos (category_en, category_bn, title_en, title_bn, description_en, description_bn, url, sort_order) values
  ('TV talk show',    'টিভি টক শো',        'Video title goes here', 'ভিডিওর শিরোনাম এখানে', 'One sentence on what the video covers.', 'ভিডিওতে কী আছে তা এক বাক্যে লিখুন।', 'https://www.youtube.com/watch?v=VIDEO_ID', 10),
  ('Legal explainer', 'আইন বিষয়ক ব্যাখ্যা', 'Video title goes here', 'ভিডিওর শিরোনাম এখানে', 'One sentence on what the video covers.', 'ভিডিওতে কী আছে তা এক বাক্যে লিখুন।', 'https://www.youtube.com/watch?v=VIDEO_ID', 20),
  ('Event speech',    'অনুষ্ঠানের বক্তব্য', 'Video title goes here', 'ভিডিওর শিরোনাম এখানে', 'One sentence on what the video covers.', 'ভিডিওতে কী আছে তা এক বাক্যে লিখুন।', 'https://www.youtube.com/watch?v=VIDEO_ID', 30);

insert into public.news (source_en, source_bn, headline_en, headline_bn, summary_en, summary_bn, url, sort_order) values
  ('Newspaper name · Date', 'পত্রিকার নাম · তারিখ', 'Headline of the report', 'প্রতিবেদনের শিরোনাম', 'One sentence summary of the story.', 'খবরের সারসংক্ষেপ এক বাক্যে।', 'https://example.com/article', 10),
  ('Newspaper name · Date', 'পত্রিকার নাম · তারিখ', 'Headline of the report', 'প্রতিবেদনের শিরোনাম', 'One sentence summary of the story.', 'খবরের সারসংক্ষেপ এক বাক্যে।', 'https://example.com/article', 20);

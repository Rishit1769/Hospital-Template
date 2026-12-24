create type public.app_role as enum ('admin', 'editor', 'front_desk');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  email text,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.is_content_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('admin','editor'))
$$;
create or replace function public.is_front_desk()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('admin','front_desk'))
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_content_editor() from public, anon;
revoke execute on function public.is_front_desk() from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_content_editor() to authenticated, service_role;
grant execute on function public.is_front_desk() to authenticated, service_role;

create policy "Users read own roles, admins read all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins remove roles" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) and user_id <> (select auth.uid()));

create table public.staff_invites (
  email text primary key,
  role public.app_role not null default 'editor',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.staff_invites to authenticated;
grant all on public.staff_invites to service_role;
alter table public.staff_invites enable row level security;
create policy "Admins manage invites" on public.staff_invites for all to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  hospital_name text not null,
  short_name text not null,
  city text not null,
  address text not null,
  map_query text not null,
  phone_general text not null,
  phone_emergency text not null,
  phone_appointments text not null,
  whatsapp_number text not null default '',
  email_general text not null,
  opd_timings text not null,
  hero_eyebrow text not null,
  hero_headline text not null,
  hero_subtext text not null,
  hero_video_url text not null default '',
  hero_video_mobile_url text not null default '',
  hero_poster_url text not null default '',
  about_image_url text not null default '',
  show_demo_notice boolean not null default true,
  seo_title text not null,
  seo_description text not null,
  social_facebook text not null default '',
  social_instagram text not null default '',
  social_linkedin text not null default '',
  social_youtube text not null default '',
  updated_at timestamptz not null default now()
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  summary text not null default '',
  description text not null default '',
  services text[] not null default '{}',
  conditions text[] not null default '{}',
  image_url text not null default '',
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now()
);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  qualifications text not null default '',
  designation text not null default '',
  department_id uuid references public.departments(id) on delete set null,
  years_experience integer,
  availability text not null default '',
  bio text not null default '',
  languages text[] not null default '{}',
  image_url text not null default '',
  is_demo boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index doctors_department_id_idx on public.doctors (department_id);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  category text not null default 'Preventive healthcare',
  author_name text not null default '',
  author_role text not null default '',
  image_url text not null default '',
  published_at date not null default current_date,
  is_published boolean not null default false,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now()
);
create index articles_published_at_idx on public.articles (published_at desc, id);

create table public.checkup_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  audience text not null default '',
  summary text not null default '',
  includes text[] not null default '{}',
  price_label text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  link_url text not null default '',
  is_active boolean not null default true,
  published_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.stats (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value integer not null default 0,
  suffix text not null default '',
  is_verified boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  attribution text not null default '',
  context text not null default '',
  is_demo boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  phone text not null,
  email text,
  department_name text not null default '',
  doctor_name text not null default '',
  preferred_date date,
  preferred_time text not null default '',
  consent boolean not null default false,
  status text not null default 'new',
  staff_notes text not null default '',
  created_at timestamptz not null default now()
);
create index appointment_requests_created_at_idx on public.appointment_requests (created_at desc, id);

grant select on public.site_settings, public.departments, public.doctors, public.articles, public.checkup_packages, public.announcements, public.stats, public.testimonials to anon;
grant select, insert, update, delete on public.site_settings, public.departments, public.doctors, public.articles, public.checkup_packages, public.announcements, public.stats, public.testimonials to authenticated;
grant all on public.site_settings, public.departments, public.doctors, public.articles, public.checkup_packages, public.announcements, public.stats, public.testimonials to service_role;
grant select, update, delete on public.appointment_requests to authenticated;
grant all on public.appointment_requests to service_role;

alter table public.site_settings enable row level security;
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.articles enable row level security;
alter table public.checkup_packages enable row level security;
alter table public.announcements enable row level security;
alter table public.stats enable row level security;
alter table public.testimonials enable row level security;
alter table public.appointment_requests enable row level security;

-- site_settings
create policy "Public reads settings" on public.site_settings for select to anon using (true);
create policy "Signed-in reads settings" on public.site_settings for select to authenticated using (true);
create policy "Editors update settings" on public.site_settings for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));

-- departments
create policy "Public reads departments" on public.departments for select to anon using (true);
create policy "Signed-in reads departments" on public.departments for select to authenticated using (true);
create policy "Editors add departments" on public.departments for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update departments" on public.departments for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete departments" on public.departments for delete to authenticated using ((select public.is_content_editor()));

-- stats
create policy "Public reads stats" on public.stats for select to anon using (true);
create policy "Signed-in reads stats" on public.stats for select to authenticated using (true);
create policy "Editors add stats" on public.stats for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update stats" on public.stats for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete stats" on public.stats for delete to authenticated using ((select public.is_content_editor()));

-- doctors
create policy "Public reads active doctors" on public.doctors for select to anon using (is_active);
create policy "Signed-in reads doctors" on public.doctors for select to authenticated using (is_active or (select public.is_content_editor()));
create policy "Editors add doctors" on public.doctors for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update doctors" on public.doctors for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete doctors" on public.doctors for delete to authenticated using ((select public.is_content_editor()));

-- articles
create policy "Public reads published articles" on public.articles for select to anon using (is_published);
create policy "Signed-in reads articles" on public.articles for select to authenticated using (is_published or (select public.is_content_editor()));
create policy "Editors add articles" on public.articles for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update articles" on public.articles for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete articles" on public.articles for delete to authenticated using ((select public.is_content_editor()));

-- checkup_packages
create policy "Public reads active packages" on public.checkup_packages for select to anon using (is_active);
create policy "Signed-in reads packages" on public.checkup_packages for select to authenticated using (is_active or (select public.is_content_editor()));
create policy "Editors add packages" on public.checkup_packages for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update packages" on public.checkup_packages for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete packages" on public.checkup_packages for delete to authenticated using ((select public.is_content_editor()));

-- announcements
create policy "Public reads active announcements" on public.announcements for select to anon using (is_active);
create policy "Signed-in reads announcements" on public.announcements for select to authenticated using (is_active or (select public.is_content_editor()));
create policy "Editors add announcements" on public.announcements for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update announcements" on public.announcements for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete announcements" on public.announcements for delete to authenticated using ((select public.is_content_editor()));

-- testimonials
create policy "Public reads published testimonials" on public.testimonials for select to anon using (is_published);
create policy "Signed-in reads testimonials" on public.testimonials for select to authenticated using (is_published or (select public.is_content_editor()));
create policy "Editors add testimonials" on public.testimonials for insert to authenticated with check ((select public.is_content_editor()));
create policy "Editors update testimonials" on public.testimonials for update to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy "Editors delete testimonials" on public.testimonials for delete to authenticated using ((select public.is_content_editor()));

-- appointment requests: never public
create policy "Front desk reads requests" on public.appointment_requests for select to authenticated using ((select public.is_front_desk()));
create policy "Front desk updates requests" on public.appointment_requests for update to authenticated using ((select public.is_front_desk())) with check ((select public.is_front_desk()));
create policy "Admins delete requests" on public.appointment_requests for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

-- Seed: demonstration content
insert into public.site_settings (id, hospital_name, short_name, city, address, map_query, phone_general, phone_emergency, phone_appointments, whatsapp_number, email_general, opd_timings, hero_eyebrow, hero_headline, hero_subtext, hero_video_url, hero_video_mobile_url, hero_poster_url, about_image_url, seo_title, seo_description)
values (1, 'Aravali Multispeciality Hospital', 'Aravali', 'Jaipur, Rajasthan',
  'Hospital address to be confirmed, Jaipur, Rajasthan, India',
  'Jaipur, Rajasthan, India',
  '+91 00000 00000', '+91 00000 00001', '+91 00000 00002', '',
  'care@example.com',
  E'Monday to Saturday: 9:00 am – 7:00 pm\nSunday: Emergency services only',
  'EXCELLENCE IN HEALTHCARE',
  E'Care that puts\nhumanity first.',
  'Advanced medicine. Exceptional specialists. Compassionate care at every step of your journey.',
  '/media/hero.mp4', '/media/hero-mobile.mp4', '/media/hero.jpg', '/media/exterior.jpg',
  'Aravali Multispeciality Hospital, Jaipur',
  'A multispeciality hospital in Jaipur bringing specialist doctors, modern diagnostics and attentive nursing together under one roof.');

insert into public.departments (slug, name, tagline, summary, description, services, conditions, image_url, sort_order) values
('cardiology', 'Cardiology', 'Care for the heart, at every stage.', 'Assessment, treatment and long-term follow-up for conditions of the heart and blood vessels.', E'Our cardiology team looks after people with heart conditions from the first consultation through to recovery and long-term follow-up. Consultations are unhurried, tests are explained in plain language, and treatment plans are agreed with you and your family.\n\nThe department works closely with emergency medicine, intensive care and rehabilitation so that care continues smoothly from one stage to the next.', array['Cardiac consultation and risk assessment','ECG and echocardiography','Treadmill stress testing','Blood pressure and cholesterol management','Cardiac rehabilitation guidance'], array['Chest pain and angina','High blood pressure','Heart rhythm disturbances','Heart failure','Follow-up after a heart procedure'], '/media/cardiology.jpg', 1),
('neurology', 'Neurology', 'Clarity for the brain, spine and nerves.', 'Diagnosis and ongoing management of conditions affecting the brain, spinal cord and nerves.', E'Neurological symptoms can be worrying and are often hard to describe. Our neurologists take time to listen, examine carefully and arrange the investigations that are actually needed.\n\nWhere a condition needs long-term management, we plan it with you, including medication reviews, lifestyle advice and rehabilitation.', array['Neurology consultation','MRI and CT imaging referral','EEG and nerve conduction studies','Headache and migraine clinic','Stroke follow-up and rehabilitation planning'], array['Recurrent headache and migraine','Epilepsy and seizures','Stroke recovery','Neuropathy','Movement disorders'], '/media/diagnostics.jpg', 2),
('orthopaedics', 'Orthopaedics', 'Helping you move with confidence again.', 'Care for bones, joints, muscles and sports injuries, from first assessment to rehabilitation.', E'From a sudden fracture to joint pain that has built up over years, our orthopaedic team aims to restore comfortable movement with the least intervention that will work.\n\nPhysiotherapists are involved from the start, so recovery plans are realistic and continue after you go home.', array['Orthopaedic consultation','Fracture and trauma care','Joint pain assessment','Sports injury management','Physiotherapy and rehabilitation'], array['Knee and hip arthritis','Back and neck pain','Fractures','Ligament and tendon injuries','Shoulder problems'], '/media/rehabilitation.jpg', 3),
('oncology', 'Oncology', 'Steady, honest support through cancer care.', 'Coordinated cancer care with clear communication for patients and families.', E'A cancer diagnosis changes a great deal at once. Our oncology team explains each step plainly, coordinates the specialists involved and makes sure you know who to call with a question.\n\nDay-care treatment areas are designed to be calm and private, with space for a family member to stay with you.', array['Oncology consultation','Treatment planning with a multidisciplinary team','Day-care treatment suite','Symptom and pain management','Counselling and family support'], array['Newly diagnosed cancer','Second opinions','Ongoing treatment review','Survivorship follow-up'], '/media/oncology.jpg', 4),
('paediatrics', 'Paediatrics', 'Gentle care for children and reassurance for parents.', 'Healthcare for infants, children and adolescents in a setting designed to put them at ease.', E'Children are not small adults, and our paediatricians treat them accordingly: at eye level, with patience, and with parents involved in every decision.\n\nWe look after routine childhood illnesses, growth and development reviews and vaccinations, and work with other specialities when a child needs more specialised care.', array['Paediatric consultation','Growth and development assessment','Vaccination','Newborn care','Childhood nutrition advice'], array['Fever and infections','Asthma and allergies','Growth concerns','Feeding difficulties'], '/media/paediatrics.jpg', 5),
('general-surgery', 'General Surgery', 'Careful surgery, clearly explained.', 'Planned and urgent surgical care with thorough preparation and attentive recovery.', E'Good surgery starts well before the operating theatre. Our surgeons explain what a procedure involves, what the alternatives are and what recovery is likely to look like, so you can decide with confidence.\n\nAfter surgery, nursing and physiotherapy teams work together to get you home safely.', array['Surgical consultation','Pre-operative assessment','Day-care procedures','Post-operative care and wound review'], array['Hernia','Gallbladder disease','Appendicitis','Lumps and swellings'], '/media/operating-theatre.jpg', 6),
('obstetrics-and-gynaecology', 'Obstetrics and Gynaecology', 'Care for women through every stage of life.', 'Pregnancy, childbirth and gynaecological care in a private, supportive setting.', E'Our obstetricians and gynaecologists look after women from adolescence through pregnancy and beyond. Antenatal visits leave time for questions, and birth plans are discussed openly.\n\nMaternity rooms are quiet and private, with space for a companion to stay.', array['Antenatal and postnatal care','Pregnancy ultrasound referral','Gynaecology consultation','Family planning advice','Menopause care'], array['Pregnancy care','Menstrual concerns','Fertility questions','Routine gynaecological review'], '/media/maternity.jpg', 7),
('emergency-medicine', 'Emergency Medicine', 'Ready when minutes matter.', 'Assessment and stabilisation for urgent and life-threatening conditions.', E'The emergency department is where urgent problems are assessed, stabilised and directed to the right specialist team. Patients are seen in order of clinical urgency, so the most seriously unwell are treated first.\n\nIf you believe someone''s life is at risk, call your local emergency number or come straight to the emergency entrance.', array['Triage and urgent assessment','Resuscitation and stabilisation','Trauma care','Coordination with intensive care and specialist teams'], array['Chest pain','Breathing difficulty','Serious injury','Sudden weakness or confusion'], '/media/emergency.jpg', 8),
('gastroenterology', 'Gastroenterology', 'Answers for digestive health.', 'Assessment and treatment of conditions of the stomach, intestines and liver.', E'Digestive symptoms are common and often manageable once properly understood. Our gastroenterologists begin with a careful conversation and examination, and recommend procedures only where they will change your care.\n\nWe also provide dietary guidance and long-term follow-up for chronic conditions.', array['Gastroenterology consultation','Endoscopy referral and counselling','Liver health assessment','Dietary guidance'], array['Acidity and reflux','Irritable bowel symptoms','Liver conditions','Persistent abdominal pain'], '/media/gastroenterology.jpg', 9),
('urology', 'Urology', 'Discreet, expert care.', 'Care for conditions of the kidneys, bladder and urinary tract, and for men''s health.', E'Urological concerns are often left longer than they should be. Our team offers private, respectful consultations and straightforward explanations of what is happening and what can be done.\n\nTreatment ranges from medication and lifestyle changes to procedures, planned together with you.', array['Urology consultation','Kidney stone assessment','Prostate health review','Urinary symptom management'], array['Kidney stones','Urinary infections','Prostate enlargement','Bladder control problems'], '/media/urology.jpg', 10);

insert into public.doctors (slug, name, qualifications, designation, department_id, years_experience, availability, bio, languages, image_url, is_demo, sort_order) values
('dr-demo-cardiology', 'Dr. Sample Name', 'MBBS, MD, DM (Cardiology)', 'Senior Consultant', (select id from public.departments where slug='cardiology'), 20, 'Mon, Wed, Fri · 10:00 am – 2:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-1.jpg', true, 1),
('dr-demo-neurology', 'Dr. Sample Name', 'MBBS, MD, DM (Neurology)', 'Consultant', (select id from public.departments where slug='neurology'), 15, 'Tue, Thu, Sat · 11:00 am – 3:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-2.jpg', true, 2),
('dr-demo-orthopaedics', 'Dr. Sample Name', 'MBBS, MS (Orthopaedics)', 'Consultant', (select id from public.departments where slug='orthopaedics'), 12, 'Mon to Sat · 9:00 am – 1:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-3.jpg', true, 3),
('dr-demo-paediatrics', 'Dr. Sample Name', 'MBBS, MD (Paediatrics)', 'Consultant', (select id from public.departments where slug='paediatrics'), 9, 'Mon to Fri · 4:00 pm – 7:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-4.jpg', true, 4),
('dr-demo-oncology', 'Dr. Sample Name', 'MBBS, MD, DM (Medical Oncology)', 'Senior Consultant', (select id from public.departments where slug='oncology'), 24, 'Tue, Thu · 10:00 am – 1:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-5.jpg', true, 5),
('dr-demo-general-surgery', 'Dr. Sample Name', 'MBBS, MS (General Surgery)', 'Consultant', (select id from public.departments where slug='general-surgery'), 17, 'Mon, Wed, Fri · 3:00 pm – 6:00 pm', 'This is a demonstration profile. Replace it with the doctor''s real name, training, areas of interest and approach to care before the website goes live.', array['English','Hindi'], '/media/doctor-6.jpg', true, 6);

insert into public.stats (label, value, suffix, is_verified, sort_order) values
('Years of medical excellence', 0, '', false, 1),
('Specialist doctors', 0, '', false, 2),
('Patients served', 0, '', false, 3),
('Hospital beds', 0, '', false, 4);

insert into public.testimonials (quote, attribution, context, is_demo, sort_order) values
('A genuine patient''s words will appear here once the hospital has their written permission to share them.', 'Patient name, with consent', 'Demonstration placeholder', true, 1);

insert into public.checkup_packages (slug, name, audience, summary, includes, price_label, sort_order) values
('essential-health-check', 'Essential Health Check', 'Adults of any age', 'A sensible starting point: the core tests and a doctor''s review to understand your general health.', array['Physician consultation','Complete blood count','Blood sugar (fasting)','Lipid profile','Liver and kidney function tests','ECG','Urine examination'], 'Price on request', 1),
('heart-health-check', 'Heart Health Check', 'Adults with risk factors or a family history', 'A focused look at the heart and circulation, reviewed by a cardiologist.', array['Cardiology consultation','ECG','Echocardiography','Treadmill stress test','Lipid profile','Blood sugar and HbA1c'], 'Price on request', 2),
('womens-wellness-check', 'Women''s Wellness Check', 'Women aged 30 and above', 'Routine screening and a gynaecology review, in a private setting.', array['Gynaecology consultation','Complete blood count','Thyroid profile','Pelvic ultrasound','Cervical screening','Breast examination'], 'Price on request', 3),
('senior-citizen-check', 'Senior Health Check', 'Adults aged 60 and above', 'A broader review covering the heart, bones, vision and everyday function.', array['Physician consultation','Blood sugar, lipid, liver and kidney tests','ECG and echocardiography','Chest X-ray','Bone health assessment','Eye and hearing check'], 'Price on request', 4);

insert into public.announcements (title, body, link_url) values
('Demonstration notice', 'Hospital announcements, such as new clinics or changed OPD timings, appear here. Edit or remove this from the staff dashboard.', '');

insert into public.articles (slug, title, excerpt, body, category, author_name, author_role, image_url, published_at, is_published) values
('when-to-get-a-routine-health-checkup', 'When should you have a routine health checkup?', 'A short guide to what a checkup is for, who benefits most, and how to prepare for one.',
$a$A routine health checkup is a planned look at your health while you feel well. Its purpose is to notice common problems such as raised blood pressure, blood sugar or cholesterol early, when small changes are often enough.

## Who benefits most

Checkups are most useful for adults over 30, people with a family history of diabetes or heart disease, and anyone who has not seen a doctor in several years. Your doctor can advise how often makes sense for you.

## How to prepare

Bring a list of your regular medicines and any previous reports. Some blood tests need you to fast, so ask when you book. Wear comfortable clothing, and allow time afterwards to talk through the results.

## What a checkup cannot do

A normal result is reassuring, but it is not a guarantee. If you develop new symptoms, see a doctor rather than waiting for your next checkup.

This article is general information and not a substitute for advice from your own doctor.$a$,
'Preventive healthcare', 'Editorial team', 'Demonstration article', '/media/lobby.jpg', '2026-12-01', true),
('recognising-the-warning-signs-of-a-stroke', 'Recognising the warning signs of a stroke', 'Stroke is a medical emergency. Knowing the signs helps people reach care sooner.',
$a$A stroke happens when the blood supply to part of the brain is interrupted. It is a medical emergency, and treatment works best when it starts early.

## Signs to watch for

Sudden drooping of one side of the face, sudden weakness or numbness in an arm or leg, and sudden slurred or confused speech are the most widely recognised signs. Sudden loss of vision, loss of balance or a severe unexplained headache can also occur.

## What to do

Call your local emergency number or go to the nearest emergency department immediately. Do not wait to see whether the symptoms pass, and note the time they began.

This article is general information and not a substitute for emergency care or advice from your own doctor.$a$,
'Medical awareness', 'Editorial team', 'Demonstration article', '/media/emergency.jpg', '2026-11-18', true),
('preparing-your-child-for-a-hospital-visit', 'Preparing your child for a hospital visit', 'A few simple steps can make a hospital visit calmer for children and parents alike.',
$a$Hospitals can feel unfamiliar to children. A little preparation goes a long way.

## Before the visit

Explain in simple, honest words where you are going and why. Avoid promising that nothing will hurt; instead, say you will be with them the whole time.

## What to bring

A favourite toy or book, a snack if permitted, and your child's vaccination and health records.

## During the visit

Let your child ask questions, and ask the doctor to explain things to them directly. Children cope better when they feel included.

This article is general information and not a substitute for advice from your own doctor.$a$,
'Doctor-authored articles', 'Editorial team', 'Demonstration article', '/media/paediatrics.jpg', '2026-11-04', true),
('looking-after-your-joints-as-you-age', 'Looking after your joints as you age', 'Everyday habits that help keep knees, hips and backs comfortable for longer.',
$a$Joint stiffness becomes more common with age, but there is a good deal you can do to stay comfortable and active.

## Keep moving

Regular, gentle activity such as walking, swimming or cycling keeps joints supple and the muscles around them strong.

## Mind your weight

Extra body weight increases the load on knees and hips. Even modest weight loss can ease symptoms.

## When to see a doctor

Seek advice if pain wakes you at night, if a joint is swollen or hot, or if stiffness is limiting your daily life.

This article is general information and not a substitute for advice from your own doctor.$a$,
'Preventive healthcare', 'Editorial team', 'Demonstration article', '/media/rehabilitation.jpg', '2026-10-21', true);

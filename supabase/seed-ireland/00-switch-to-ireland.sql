-- Switch Work Hive from the Gulf to Ireland and Europe. Run before 01-companies.sql.
begin;

alter table jobs add column if not exists salary_min int;
alter table jobs add column if not exists salary_max int;
alter table jobs add column if not exists work_mode text;
alter table jobs alter column responsibilities set default array[]::text[];
alter table jobs alter column requirements set default array[]::text[];

-- Threads point at jobs without a cascade; detach them so the old jobs can go.
update message_threads set job_id = null where job_id in (select id from jobs);
update endorsement_requests set job_id = null where job_id in (select id from jobs);
update endorsements_received set job_id = null where job_id in (select id from jobs);

-- Companies cascade to their jobs, facts, saved, dismissed and applications.
delete from companies;

delete from mentors; delete from alumni_moves; delete from internship_listings; delete from events; delete from connections_pool;

insert into mentors (name, role, focus, photo) values
  ('Aoife Byrne', 'Engineering Manager, Liffey Cloud', 'Moving from senior engineer to engineering manager', null),
  ('Ravi Menon', 'Principal Product Designer, Corrib Pay', 'Building a design career in fintech', null),
  ('Siobhán Walsh', 'Head of Data, Boyne Analytics', 'Breaking into data science from analytics', null);
insert into alumni_moves (name, from_role, to_role, when_year) values
  ('Ciarán Doyle', 'Junior Developer', 'Senior Backend Engineer', '2025'),
  ('Priya Iyer', 'QA Analyst', 'Test Automation Lead', '2025'),
  ('Niamh Kelly', 'Business Analyst', 'Product Manager', '2026'),
  ('Tomasz Nowak', 'Service Desk Analyst', 'Cloud Engineer', '2026');
insert into internship_listings (title, company, location, term, note) values
  ('Software Engineering Intern', 'Liffey Cloud', 'Dublin, Ireland', 'Summer 2027', 'Twelve weeks on a product team, with a mentor.'),
  ('Data Analytics Intern', 'Corrib Pay', 'Galway, Ireland', 'Jan to Jun 2027', 'Six-month placement for third-year students.'),
  ('UX Design Intern', 'Kinsale Health', 'Cork, Ireland', 'Summer 2027', 'Research and prototyping on a medtech app.');
insert into events (title, event_date, format, body) values
  ('Endorsements in Practice', 'FEB 12, 2027', 'In person · Dublin', 'How named, job-specific references change tech hiring, with talent leads from three Irish companies.'),
  ('Breaking into Tech in Ireland', 'MAR 05, 2027', 'Online', 'Permits, Stamp 1G, CVs and first roles, for graduates and international students.'),
  ('Cork Engineering Meetup', 'MAR 26, 2027', 'In person · Cork', 'Talks on platform engineering and security from local teams.');
insert into connections_pool (role, org, location, industry, degree) values
  ('Senior Software Engineer', 'Liffey Cloud', 'Dublin, Ireland', 'Software & SaaS', 1),
  ('Product Manager', 'Corrib Pay', 'Galway, Ireland', 'Financial Services', 1),
  ('Engineering Manager', 'Boyne Analytics', 'Dublin, Ireland', 'Software & SaaS', 2),
  ('UX Researcher', 'Kinsale Health', 'Cork, Ireland', 'Health & MedTech', 1),
  ('Data Scientist', 'Shannon Data', 'Limerick, Ireland', 'Software & SaaS', 2),
  ('DevOps Engineer', 'Quay Systems', 'Dublin, Ireland', 'Software & SaaS', 1),
  ('Scrum Master', 'Atlantic Insurance', 'Dublin, Ireland', 'Insurance', 2),
  ('Security Engineer', 'Granite Security', 'Cork, Ireland', 'Cybersecurity', 1),
  ('Head of Design', 'Copper Digital', 'Dublin, Ireland', 'Consulting & IT Services', 2),
  ('QA Lead', 'Heron Games', 'Galway, Ireland', 'Gaming & Media', 1),
  ('Technical Project Manager', 'Northlight Networks', 'Dublin, Ireland', 'Telecommunications', 1),
  ('Frontend Engineer', 'Puffin Labs', 'Remote, Ireland', 'Software & SaaS', 2);

commit;

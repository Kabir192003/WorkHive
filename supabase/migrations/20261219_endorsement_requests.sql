-- Real endorsement requests.
-- A candidate creates a request and gets a private link. The person they worked with
-- opens it (no account needed), answers three questions, and the endorsement lands on
-- the candidate's profile, attached to the job they were applying for.
-- Endorsers never touch tables directly: they go through two security-definer
-- functions that only accept a valid, unused token.

create table if not exists endorsement_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  endorser_name text not null check (char_length(endorser_name) between 1 and 80),
  relationship text not null check (char_length(relationship) between 1 and 160),
  job_id uuid references jobs(id) on delete set null,
  note text check (char_length(note) <= 600),
  status text not null default 'pending' check (status in ('pending', 'completed', 'declined')),
  endorser_role text check (char_length(endorser_role) <= 120),
  answer_owned text check (char_length(answer_owned) <= 800),
  answer_strength text check (char_length(answer_strength) <= 800),
  answer_again text check (char_length(answer_again) <= 800),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists endorsement_requests_profile_idx on endorsement_requests (profile_id, created_at desc);

alter table endorsement_requests enable row level security;

-- The candidate sees and manages only their own requests. No update policy: answers
-- can only be written by the endorser through submit_endorsement().
create policy "own requests: read" on endorsement_requests for select using (auth.uid() = profile_id);
create policy "own requests: create" on endorsement_requests for insert with check (auth.uid() = profile_id);
create policy "own requests: delete" on endorsement_requests for delete using (auth.uid() = profile_id);

-- Endorsements can now point back to the request and job they came from.
alter table endorsements_received add column if not exists request_id uuid references endorsement_requests(id) on delete set null;
alter table endorsements_received add column if not exists job_id uuid references jobs(id) on delete set null;

-- What the endorser is allowed to see: who is asking and for what. Nothing else.
create or replace function get_endorsement_request(p_token text)
returns table (candidate_name text, candidate_headline text, endorser_name text, relationship text,
               note text, job_title text, company text, status text)
language sql security definer set search_path = public stable as $$
  select p.name, p.headline, r.endorser_name, r.relationship, r.note, j.title, c.name, r.status
  from endorsement_requests r
  join profiles p on p.id = r.profile_id
  left join jobs j on j.id = r.job_id
  left join companies c on c.id = j.company_id
  where r.token = p_token
$$;

create or replace function submit_endorsement(p_token text, p_decline boolean, p_role text,
                                              p_owned text, p_strength text, p_again text)
returns text
language plpgsql security definer set search_path = public as $$
declare r endorsement_requests%rowtype;
begin
  select * into r from endorsement_requests where token = p_token for update;
  if not found then return 'not_found'; end if;
  if r.status <> 'pending' then return 'already_answered'; end if;

  if p_decline then
    update endorsement_requests set status = 'declined', completed_at = now() where id = r.id;
    return 'declined';
  end if;

  if coalesce(char_length(trim(p_owned)), 0) < 20 or coalesce(char_length(trim(p_strength)), 0) < 20 then
    return 'too_short';
  end if;

  update endorsement_requests
     set status = 'completed', completed_at = now(),
         endorser_role = left(trim(p_role), 120),
         answer_owned = left(trim(p_owned), 800),
         answer_strength = left(trim(p_strength), 800),
         answer_again = left(trim(coalesce(p_again, '')), 800)
   where id = r.id;

  insert into endorsements_received (profile_id, quote, by_name, by_role, basis, request_id, job_id)
  values (r.profile_id, left(trim(p_strength), 800), r.endorser_name, left(trim(p_role), 120), r.relationship, r.id, r.job_id);

  update profiles set endorsement_score = least(1000, coalesce(endorsement_score, 500) + 40) where id = r.profile_id;
  return 'completed';
end $$;

revoke all on function get_endorsement_request(text) from public;
revoke all on function submit_endorsement(text, boolean, text, text, text, text) from public;
grant execute on function get_endorsement_request(text) to anon, authenticated;
grant execute on function submit_endorsement(text, boolean, text, text, text, text) to anon, authenticated;

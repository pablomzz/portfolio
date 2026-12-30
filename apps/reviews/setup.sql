-- The ratings and comments of the portfolio. Run it whole in the SQL editor of the Supabase project. A second run changes nothing that people wrote.
-- The page has a public key, so everybody can call what "anon" may call. That is three functions, and nothing else:
--   read_reviews       the count and the average of each tool, and the comments that the owner let through
--   leave_review       one rating for each tool and browser, with an optional comment. A second one replaces the first.
--   take_back_review   deletes it
-- No table is open. A comment waits until the owner sets "shown" to TRUE in the table editor. FALSE hides a review and takes its stars out.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  shown boolean,
  project text not null,
  tool text not null,
  stars smallint not null check (stars between 1 and 5),
  comment text check (char_length(comment) between 1 and 500),
  lang text not null check (lang in ('es', 'en')),
  day date not null default current_date,
  owner bytea not null,
  unique (project, tool, owner)
);
comment on column public.reviews.shown is 'Empty: the comment waits. TRUE: it shows. FALSE: hidden, and its stars do not count.';
comment on column public.reviews.owner is 'A hash of a random key that only the visitor''s browser has. It says nothing about the person.';
alter table public.reviews enable row level security;
revoke all on public.reviews from public, anon, authenticated;

-- The tools that a person can rate. apps/reviews/tools.json has the same list, and a test compares them.
create table if not exists private.review_tools (project text, tool text, primary key (project, tool));
insert into private.review_tools values
  ('mas-cerca', 'ocho'), ('mas-cerca', 'hace'), ('mas-cerca', 'cancion'), ('mas-cerca', 'cuatro'), ('mas-cerca', 'preguntas'), ('mas-cerca', 'mano'),
  ('mas-cerca', 'buendia'), ('mas-cerca', 'repreguntar'), ('mas-cerca', 'mesa'), ('mas-cerca', 'silencio'), ('mas-cerca', 'juntar'), ('mas-cerca', 'martes'),
  ('lo-justo', 'cuenta'), ('ai-native-sdlc', 'tanteo'), ('survival-kit', 'guia'), ('noche-de-los-museos', 'mapa'),
  ('augenloop-toolkit', 'adoption-index'), ('augenloop-toolkit', 'baseline-diff'), ('augenloop-toolkit', 'budget-case'), ('augenloop-toolkit', 'current-condition'),
  ('augenloop-toolkit', 'devex-radar'), ('augenloop-toolkit', 'dot-vote'), ('augenloop-toolkit', 'first-90-days'), ('augenloop-toolkit', 'focus-ledger'),
  ('augenloop-toolkit', 'friction-hunter'), ('augenloop-toolkit', 'future-retro'), ('augenloop-toolkit', 'guardrail-auditor'), ('augenloop-toolkit', 'jargon-decoder'),
  ('augenloop-toolkit', 'kata-board'), ('augenloop-toolkit', 'kata-copilot'), ('augenloop-toolkit', 'metrics-catalog'), ('augenloop-toolkit', 'one-pager'),
  ('augenloop-toolkit', 'roi-readout'), ('augenloop-toolkit', 'skilling-planner'), ('augenloop-toolkit', 'target-condition'), ('augenloop-toolkit', 'team-designer')
on conflict do nothing;

-- Against spam: how often one connection wrote today, for each tool. The address itself is never in a table, only a hash with a secret of the day.
-- The secret and the counts go with the first call of the next day, a read too, and then nobody can link the hash to an address.
create table if not exists private.review_days (day date primary key, secret text not null default gen_random_uuid()::text || gen_random_uuid()::text);
create table if not exists private.review_visits (day date references private.review_days on delete cascade, visitor bytea, tool text, n int not null default 1, primary key (day, visitor, tool));
alter table private.review_tools enable row level security;
alter table private.review_days enable row level security;
alter table private.review_visits enable row level security;

-- Who is calling, as far as the limits go. Cloudflare, in front of Supabase, writes the first header, and a visitor cannot. An IPv6 home has millions
-- of addresses, so its first half counts. With no address at all only the limit for everybody is left.
create or replace function private.review_address()
returns text language plpgsql stable set search_path = '' as $$
declare
  headers json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  address text := btrim(coalesce(headers ->> 'cf-connecting-ip', split_part(headers ->> 'x-forwarded-for', ',', 1), ''));
begin
  if position(':' in address) > 0 then return host(network(set_masklen(address::inet, 64))); end if;
  return nullif(address, '');
exception when others then return address;
end $$;

-- Each function that works with the day says its own time zone, so the day is the same one for every caller.
-- "state" says what became of the comment: stars (there is none), waits, shown or hidden.
create or replace function public.leave_review(p_project text, p_tool text, p_stars int, p_comment text, p_lang text, p_key text)
returns jsonb language plpgsql volatile security definer set search_path = '' set timezone = 'UTC' as $$
declare
  per_tool constant int := 20;       -- one connection and one tool: a group on one wifi, with a change of mind
  per_visitor constant int := 40;    -- one connection and all tools
  per_day constant int := 2000;      -- all visitors together
  words text; address text; me bytea; here int; mine int; everyone int; r public.reviews;
begin
  if char_length(p_comment) > 2000 then return jsonb_build_object('ok', false, 'why', 'long'); end if;
  words := nullif(btrim(regexp_replace(p_comment, '\s+', ' ', 'g')), '');
  -- The stories of the news page are tools by the shape of their id: n, the day as yymmdd, a hyphen and one digit, and "c" for the comment.
  -- So a new story needs no change here. The day must exist, from November 2026 to tomorrow. Words go to the id with "c", and only there.
  if not (exists (select 1 from private.review_tools t where t.project = p_project and t.tool = p_tool)
          or coalesce(p_project = 'ai-signals' and p_tool ~ '^n[0-9]{2}((0[13578]|1[02])(0[1-9]|[12][0-9]|3[01])|(0[469]|11)(0[1-9]|[12][0-9]|30)|02(0[1-9]|1[0-9]|2[0-9]))-[1-9]c?$'
                      and substr(p_tool, 2, 6) between '261101' and to_char(current_date + 1, 'YYMMDD')
                      and (right(p_tool, 1) = 'c') = (words is not null), false))
     or p_stars is null or p_stars not between 1 and 5 or p_lang is null or p_lang not in ('es', 'en')
     or coalesce(char_length(p_key), 0) not between 32 and 64 then
    return jsonb_build_object('ok', false, 'why', 'wrong');
  end if;
  if char_length(words) > 500 then return jsonb_build_object('ok', false, 'why', 'long'); end if;
  -- Spam wants a link, and a private person does not want their phone or mail here.
  if words ~* '(https?:|www\.|\m[[:alnum:]-]+\.(com|net|org|ar|io|ru|cn|xyz|top|info|shop|site|online|link|ly)\M|[[:alnum:]]@[[:alnum:]]|(\d[ ().+-]*){9,})' then
    return jsonb_build_object('ok', false, 'why', 'contact');
  end if;

  -- A refused call does not count, so one connection that goes on cannot use up the day of the others.
  delete from private.review_days where day < current_date;
  insert into private.review_days (day) values (current_date) on conflict do nothing;
  address := private.review_address();
  select sha256(convert_to(d.secret || coalesce(address, ''), 'UTF8')) into me from private.review_days d where d.day = current_date;
  perform pg_advisory_xact_lock(hashtext('reviews'), hashtext(encode(me, 'hex')));   -- two calls at once from one connection wait for each other
  select coalesce(sum(v.n) filter (where v.tool = p_project || '/' || p_tool), 0), coalesce(sum(v.n), 0) into here, mine from private.review_visits v where v.day = current_date and v.visitor = me;
  select coalesce(sum(v.n), 0) into everyone from private.review_visits v where v.day = current_date;
  if everyone >= per_day or address is not null and (here >= per_tool or mine >= per_visitor) then return jsonb_build_object('ok', false, 'why', 'later'); end if;
  insert into private.review_visits as v (day, visitor, tool) values (current_date, me, p_project || '/' || p_tool) on conflict (day, visitor, tool) do update set n = v.n + 1;

  -- A changed comment gets a new row. So an approval that the owner gives to the old text, on a screen that is a minute old, finds nothing.
  delete from public.reviews x where x.project = p_project and x.tool = p_tool and x.owner = sha256(convert_to(p_key, 'UTF8')) and x.shown is not false and x.comment is distinct from words;
  insert into public.reviews (project, tool, stars, comment, lang, owner)
    values (p_project, p_tool, p_stars, words, p_lang, sha256(convert_to(p_key, 'UTF8')))
    on conflict (project, tool, owner) do update set stars = excluded.stars, lang = excluded.lang, day = current_date, comment = excluded.comment
    returning * into r;
  return jsonb_build_object('ok', true, 'state', case when r.shown is false then 'hidden' when r.comment is null then 'stars' when r.shown then 'shown' else 'waits' end);
end $$;

-- The average shows from five ratings on: before that, one person moves it too much, and a first high mark pulls the next ones up.
-- "waiting" says how many comments wait for the owner, and nothing about them.
create or replace function public.read_reviews(p_project text)
returns jsonb language plpgsql volatile security definer set search_path = '' set timezone = 'UTC' as $$
begin
  delete from private.review_days where day < current_date;
  return (select coalesce(jsonb_object_agg(t.tool, jsonb_build_object('n', t.n, 'average', t.average, 'waiting', t.waiting, 'comments', t.comments)), '{}')
  from (
    select r.tool, count(*) as n, case when count(*) >= 5 then round(avg(r.stars), 1) end as average, count(*) filter (where r.comment is not null and r.shown is null) as waiting,
      (select coalesce(jsonb_agg(jsonb_build_object('text', c.comment, 'lang', c.lang, 'month', to_char(c.day, 'YYYY-MM')) order by c.id desc), '[]')
       from (select * from public.reviews x where x.project = p_project and x.tool = r.tool and x.shown and x.comment is not null order by x.id desc limit 20) c) as comments
    from public.reviews r where r.project = p_project and r.shown is not false group by r.tool
  ) t);
end $$;

create or replace function public.take_back_review(p_project text, p_tool text, p_key text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  delete from public.reviews where project = p_project and tool = p_tool and owner = sha256(convert_to(p_key, 'UTF8'));
  return jsonb_build_object('ok', true);
end $$;

-- A new function is open to everybody in Postgres, so close each one first.
revoke all on function private.review_address() from public, anon, authenticated;
revoke all on function public.leave_review(text, text, int, text, text, text), public.read_reviews(text), public.take_back_review(text, text, text) from public, anon, authenticated;
grant execute on function public.leave_review(text, text, int, text, text, text), public.read_reviews(text), public.take_back_review(text, text, text) to anon;


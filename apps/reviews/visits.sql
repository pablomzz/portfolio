-- The count of visits of the site. Run it after setup.sql: it uses the same day, with its secret. A second run changes no number.
-- A visitor can call one more function, count_visit, and open no table:
--   it adds one to a project, once a day for each connection and browser, and it tells the total of the site only from 100 visits on.
-- What stays is a number for each day and project. The coded marks that keep a person from being counted twice go with the first call of the next day.
-- The owner reads the numbers in two views: visits_total and visits_by_day. A day here is a day in UTC.

create table if not exists private.visit_places (project text primary key, name text not null);
insert into private.visit_places values
  ('site', 'The whole site'), ('augenloop-toolkit', 'AugenLoop Toolkit'), ('ai-coach-kit', 'AI Coach Kit'), ('ai-native-sdlc', 'Tanteo'), ('survival-kit', 'Survival Kit'), ('job-funnel', 'Job Funnel'),
  ('roleplay-academy', 'Roleplay Academy'), ('mas-cerca', 'Vaivén'), ('coreuta', 'Coreuta'), ('lo-justo', 'Clarita la Cuenta'), ('noche-de-los-museos', 'Noche de los Museos'), ('cordoba-cultural', 'Córdoba Cultural'), ('cena-resuelta', 'Dinner, Decided'), ('ai-signals', 'AI Adoption Signals'), ('movie-picks', 'Movie picks'), ('test', 'Tests')
on conflict (project) do update set name = excluded.name;
create table if not exists private.visit_counts (day date, project text references private.visit_places, n int not null default 1, primary key (day, project));
-- The kit had another id and another name. Its visits go to the new one, and the old one leaves. A second run finds nothing to move.
insert into private.visit_counts as c (day, project, n) select day, 'ai-coach-kit', n from private.visit_counts where project = 'reinvention-kit'
on conflict (day, project) do update set n = c.n + excluded.n;
delete from private.visit_counts where project = 'reinvention-kit';
delete from private.visit_places where project = 'reinvention-kit';
create table if not exists private.visit_marks (day date references private.review_days on delete cascade, project text, connection bytea, browser bytea, primary key (day, project, connection, browser));
alter table private.visit_places enable row level security;
alter table private.visit_counts enable row level security;
alter table private.visit_marks enable row level security;

create or replace function public.count_visit(p_project text)
returns jsonb language plpgsql volatile security definer set search_path = '' set timezone = 'UTC' as $$
declare
  per_connection constant int := 10;    -- an office behind one address has many browsers, and one person with a script has no more than this
  per_day constant int := 20000;        -- for one project
  show_from constant int := 100;
  agent text; address text; word text; total bigint;
begin
  delete from private.review_days where day < current_date;
  insert into private.review_days (day) values (current_date) on conflict do nothing;
  address := private.review_address();
  begin agent := left(coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> 'user-agent', 400); exception when others then agent := null; end;
  if address is not null and coalesce(agent, '') !~* '((?<!cu)bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|scrap|curl|wget|python|^node|^$)'
     and exists (select 1 from private.visit_places p where p.project = p_project) then
    select d.secret into word from private.review_days d where d.day = current_date;
    perform pg_advisory_xact_lock(hashtext('visits'), hashtext(p_project || word || address));   -- two calls at once from one connection wait for each other
    if (select count(*) from private.visit_marks m where m.day = current_date and m.project = p_project and m.connection = sha256(convert_to(word || 'visit' || address, 'UTF8'))) < per_connection
       and coalesce((select c.n from private.visit_counts c where c.day = current_date and c.project = p_project), 0) < per_day then
      insert into private.visit_marks values (current_date, p_project, sha256(convert_to(word || 'visit' || address, 'UTF8')), sha256(convert_to(word || address || agent, 'UTF8'))) on conflict do nothing;
      if found then
        insert into private.visit_counts as c (day, project) values (current_date, p_project) on conflict (day, project) do update set n = c.n + 1;
      end if;
    end if;
  end if;
  select sum(c.n) into total from private.visit_counts c where c.project = 'site';
  return jsonb_build_object('total', case when total >= show_from then total end);
end $$;

-- For the owner, in the Table Editor. They run with the rights of the person who looks, and a visitor has none.
create or replace view public.visits_total with (security_invoker = true) as
  select p.name as project, coalesce(sum(c.n) filter (where c.day = current_date), 0) as today, coalesce(sum(c.n) filter (where c.day > current_date - 7), 0) as last_7_days, coalesce(sum(c.n), 0) as total
  from private.visit_places p left join private.visit_counts c using (project) where p.project <> 'test' group by p.project, p.name order by p.project <> 'site', total desc, p.name;
create or replace view public.visits_by_day with (security_invoker = true) as
  select c.day, p.name as project, c.n as visits from private.visit_counts c join private.visit_places p using (project) where p.project <> 'test' order by c.day desc, p.project <> 'site', c.n desc, p.name;

revoke all on public.visits_total, public.visits_by_day from public, anon, authenticated;
revoke all on function public.count_visit(text) from public, anon, authenticated;
grant execute on function public.count_visit(text) to anon;

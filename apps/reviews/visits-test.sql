-- What the count of visits does and does not do. Run it after visits.sql, whole. It leaves nothing behind, also when a test fails.
drop table if exists pg_temp.visit_tests;
create temp table visit_tests (n int, result text, test text);

do $$
declare
  seen text[] := '{}'; r jsonb; i int; step text; before int;
  phone constant text := '"user-agent":"Mozilla/5.0 (iPhone)"'; laptop constant text := '"user-agent":"Mozilla/5.0 (Macintosh)"';
begin
  begin
    delete from private.visit_counts; delete from private.review_days;   -- comes back at the end, too
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.7",' || phone || '}', true);
    set local role anon;
    r := public.count_visit('site'); perform public.count_visit('site'); perform public.count_visit('mas-cerca');
    seen := seen || format('%s|the first visits do not tell the total', r = '{"total":null}');
    foreach step in array array['select * from private.visit_counts', 'select * from private.visit_marks', 'select * from public.visits_total', 'select * from public.visits_by_day', 'insert into private.visit_counts values (current_date, ''site'', 9)', 'delete from public.visits_by_day'] loop
      begin execute step; seen := seen || format('false|a visitor cannot: %s', step);
      exception when insufficient_privilege or object_not_in_prerequisite_state then seen := seen || format('true|a visitor cannot: %s', step); end;
    end loop;
    reset role;
    seen := seen || format('%s|one person counts once a day for each project', (select jsonb_object_agg(project, n) from private.visit_counts) = '{"site":1,"mas-cerca":1}');
    seen := seen || format('%s|the owner sees each project with its name, and those with no visit too', (select total from public.visits_total where project = 'Vaivén') = 1 and (select total from public.visits_total where project = 'Coreuta') = 0 and (select count(*) from public.visits_total) = 11);
    seen := seen || format('%s|the owner sees each day', (select visits from public.visits_by_day where day = current_date and project = 'The whole site') = 1);

    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.7",' || laptop || '}', true);
    perform public.count_visit('site');
    seen := seen || format('%s|two browsers behind one address are two visits', (select n from private.visit_counts where project = 'site') = 2);
    for i in 1..30 loop perform set_config('request.headers', format('{"cf-connecting-ip":"203.0.113.7","x-forwarded-for":"198.51.100.%s","user-agent":"Mozilla/5.0 v%s"}', i, i), true); perform public.count_visit('site'); end loop;
    seen := seen || format('%s|one connection cannot push the number up without end', (select n from private.visit_counts where project = 'site') = 10);
    for i in 1..30 loop perform set_config('request.headers', format('{"cf-connecting-ip":"2001:db8:1:2::%s","user-agent":"Mozilla/5.0 v%s"}', i, i), true); perform public.count_visit('site'); end loop;
    seen := seen || format('%s|nor can one IPv6 home', (select n from private.visit_counts where project = 'site') = 20);

    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.60",' || phone || '}', true);
    before := (select n from private.visit_counts where project = 'site');
    for i in 1..20 loop
      perform set_config('timezone', case when i % 2 = 0 then 'Etc/GMT-14' else 'Etc/GMT+12' end, true);
      perform public.count_visit('site'); perform public.read_reviews('mas-cerca'); perform public.leave_review('mas-cerca', 'martes', 9, null, 'es', 'x');
    end loop;
    perform set_config('timezone', 'UTC', true);
    seen := seen || format('%s|the day is the same one for every caller, whatever time zone the call says', (select n from private.visit_counts where project = 'site') = before + 1 and (select count(distinct day) from private.visit_counts) = 1);
    delete from private.visit_marks where browser = sha256(convert_to((select secret from private.review_days where day = current_date) || '203.0.113.60Mozilla/5.0 (iPhone)', 'UTF8')); update private.visit_counts set n = before where project = 'site';

    before := (select sum(n) from private.visit_counts);
    foreach step in array array['LinkedInBot/1.0 (compatible; Mozilla/5.0)', 'Mozilla/5.0 (compatible; Googlebot/2.1)', 'Mozilla/5.0 HeadlessChrome/130', 'curl/8', 'node', ''] loop
      perform set_config('request.headers', format('{"cf-connecting-ip":"203.0.113.99","user-agent":"%s"}', step), true); perform public.count_visit('site');
    end loop;
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.99"}', true); perform public.count_visit('site');
    perform set_config('request.headers', '{' || phone || '}', true); perform public.count_visit('site');
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.98",' || phone || '}', true); perform public.count_visit('nada'); perform public.count_visit(null);
    seen := seen || format('%s|robots, a call with no address and an unknown project do not count', (select sum(n) from private.visit_counts) = before);
    perform public.count_visit('test');
    seen := seen || format('%s|a test is not in the numbers of the owner', (select n from private.visit_counts where project = 'test') = 1 and not exists (select 1 from public.visits_by_day where project = 'Tests') and not exists (select 1 from public.visits_total where project = 'Tests'));

    insert into private.visit_counts values (current_date - 40, 'site', 78), (current_date - 40, 'coreuta', 500);
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.50",' || phone || '}', true);
    r := public.count_visit('coreuta');
    seen := seen || format('%s|98 visits to the site stay with the owner, whatever its projects have', r = '{"total":null}');
    r := public.count_visit('site');
    seen := seen || format('%s|99 too', r = '{"total":null}');
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.51",' || phone || '}', true);
    r := public.count_visit('site');
    seen := seen || format('%s|from 100 on, everybody sees the total', r = '{"total":100}');

    seen := seen || format('%s|no address and no browser is saved, only a hash with the secret of the day', not exists (select 1 from private.visit_marks m where position(convert_to('203.0.113', 'UTF8') in m.connection) > 0 or position(convert_to('Mozilla', 'UTF8') in m.browser) > 0 or m.connection = sha256('203.0.113.51') or octet_length(m.connection) <> 32));
    insert into private.review_days (day) values (current_date - 1);
    insert into private.visit_marks values (current_date - 1, 'site', 'x', 'y');
    perform public.read_reviews('mas-cerca');
    seen := seen || format('%s|the marks of yesterday go with the first call of today, and the numbers stay', not exists (select 1 from private.visit_marks where day < current_date) and (select n from private.visit_counts where day = current_date - 40 and project = 'site') = 78);
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then seen := seen || format('false|the tests stopped early: %s', sqlerrm); end if;
  end;
  for i in 1..cardinality(seen) loop insert into visit_tests values (i, case when split_part(seen[i], '|', 1) in ('t', 'true') then 'ok' else 'FAIL' end, substr(seen[i], strpos(seen[i], '|') + 1)); end loop;
end $$;
select n, result, test from visit_tests order by n;

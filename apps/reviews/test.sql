-- What an anonymous visitor can and cannot do with the ratings. Run it after setup.sql, whole. It leaves nothing behind: every row that it
-- writes goes back at the end, also when a test fails. The last statement gives one line for each test: "ok" or "FAIL".
drop table if exists pg_temp.review_tests;
create temp table review_tests (n int, result text, test text);

do $$
declare
  seen text[] := '{}'; r jsonb; rows int; i bigint;
  key1 constant text := repeat('a', 36); key2 constant text := repeat('b', 36);
  step text;
begin
  begin
    delete from public.reviews; delete from private.review_days;   -- comes back at the end, too
    perform set_config('request.headers', '{"x-forwarded-for":"203.0.113.7, 10.0.0.1"}', true);
    set local role anon;

    r := public.leave_review('mas-cerca', 'cuatro', 4, '  Nos   reímos mucho ', 'es', key1);
    seen := seen || format('%s|a visitor sends a rating with a comment, and hears that it waits', r = '{"ok":true,"state":"waits"}');
    r := public.read_reviews('mas-cerca');
    seen := seen || format('%s|the rating counts, the comment does not show, and there is no average yet', r = '{"cuatro":{"n":1,"average":null,"waiting":1,"comments":[]}}');

    foreach step in array array[
      'select comment from public.reviews', 'update public.reviews set shown = true', 'delete from public.reviews', 'truncate public.reviews',
      'insert into public.reviews (project, tool, stars, lang, owner, shown) values (''mas-cerca'', ''cuatro'', 5, ''es'', ''x'', true)',
      'select * from private.review_visits', 'select * from private.review_days', 'insert into private.review_tools values (''x'', ''y'')'] loop
      begin
        execute step;
        seen := seen || format('false|a visitor cannot: %s', step);
      exception when insufficient_privilege then
        seen := seen || format('true|a visitor cannot: %s', step);
      end;
    end loop;

    r := public.take_back_review('mas-cerca', 'cuatro', key2);
    seen := seen || format('%s|another visitor cannot delete it', public.read_reviews('mas-cerca') #>> '{cuatro,n}' = '1');

    r := public.leave_review('mas-cerca', 'cuatro', 2, 'Nos reímos mucho', 'es', key1);
    seen := seen || format('%s|a second rating from the same browser takes the place of the first', r ->> 'ok' = 'true' and public.read_reviews('mas-cerca') #>> '{cuatro,n}' = '1');

    seen := seen || format('%s|six stars, an unknown tool, a missing star and a short key are refused',
      public.leave_review('mas-cerca', 'cuatro', 6, null, 'es', key2) ->> 'why' = 'wrong' and public.leave_review('mas-cerca', 'nada', 5, null, 'es', key2) ->> 'why' = 'wrong'
      and public.leave_review('mas-cerca', 'cuatro', null, null, 'es', key2) ->> 'why' = 'wrong' and public.leave_review('mas-cerca', 'cuatro', 5, null, 'es', 'x') ->> 'why' = 'wrong');
    seen := seen || format('%s|a comment of 501 letters is refused', public.leave_review('mas-cerca', 'cuatro', 5, repeat('a', 501), 'es', key2) ->> 'why' = 'long');
    foreach step in array array['mirá https://x.test', 'entrá a barato.shop', 'escribime a ana@correo', 'llamame al 351 555-0199 12'] loop
      seen := seen || format('%s|a link, a mail or a phone is refused: %s', public.leave_review('mas-cerca', 'cuatro', 5, step, 'es', key2) ->> 'why' = 'contact', step);
    end loop;
    seen := seen || format('%s|a normal text with years, times and dots is fine', public.leave_review('mas-cerca', 'mesa', 5, 'Desde 2020-2024 no pasaba. A las 21:30 seguimos...muy bueno', 'es', key2) ->> 'ok' = 'true');
    seen := seen || format('%s|spaces alone are no comment', public.leave_review('mas-cerca', 'mano', 5, '   ', 'es', key2) = '{"ok":true,"state":"stars"}');

    reset role;
    update public.reviews set shown = true where tool = 'cuatro';
    set local role anon;
    r := public.read_reviews('mas-cerca') #> '{cuatro,comments}';
    seen := seen || format('%s|after the owner lets it through, the comment shows with its month and no owner or day', jsonb_array_length(r) = 1 and r -> 0 = jsonb_build_object('text', 'Nos reímos mucho', 'lang', 'es', 'month', to_char(current_date, 'YYYY-MM')));
    r := public.leave_review('mas-cerca', 'cuatro', 3, 'Nos reímos mucho', 'es', key1);
    seen := seen || format('%s|new stars keep an approved comment', r ->> 'state' = 'shown' and jsonb_array_length(public.read_reviews('mas-cerca') #> '{cuatro,comments}') = 1);
    r := public.leave_review('mas-cerca', 'cuatro', 3, 'Otra cosa', 'es', key1);
    seen := seen || format('%s|a changed comment waits again', r ->> 'state' = 'waits' and jsonb_array_length(public.read_reviews('mas-cerca') #> '{cuatro,comments}') = 0);

    reset role;
    update public.reviews set shown = false where tool = 'cuatro';
    set local role anon;
    r := public.leave_review('mas-cerca', 'cuatro', 1, 'Insisto', 'es', key1);
    seen := seen || format('%s|a hidden review does not count, a new text does not bring it back, and the answer says so', public.read_reviews('mas-cerca') -> 'cuatro' is null and r ->> 'state' = 'hidden');

    r := public.leave_review('mas-cerca', 'silencio', 5, 'Muy lindo', 'es', key1);
    reset role;
    select max(id) into i from public.reviews where tool = 'silencio';
    set local role anon;
    r := public.leave_review('mas-cerca', 'silencio', 5, 'Un insulto', 'es', key1);
    reset role;
    update public.reviews set shown = true where id = i;   -- the owner approves what an old screen shows
    set local role anon;
    seen := seen || format('%s|a text that changed after the owner read it does not show', jsonb_array_length(public.read_reviews('mas-cerca') #> '{silencio,comments}') = 0);

    for i in 1..5 loop r := public.leave_review('mas-cerca', 'juntar', 3 + i % 3, null, 'en', repeat(i::text, 36)); end loop;
    seen := seen || format('%s|from five ratings on there is an average (4, 5, 3, 4 and 5 make 4.2)', public.read_reviews('mas-cerca') #>> '{juntar,average}' = '4.2');

    r := public.take_back_review('mas-cerca', 'mesa', key2);
    seen := seen || format('%s|a visitor deletes their own review', public.read_reviews('mas-cerca') -> 'mesa' is null);

    reset role;
    delete from private.review_days;
    set local role anon;
    for i in 1..600 loop r := public.leave_review('mas-cerca', 'martes', 5, null, 'es', key1); end loop;
    reset role;
    select sum(n) into rows from private.review_visits;
    set local role anon;
    seen := seen || format('%s|one connection cannot write without end, and its refused calls do not count', r ->> 'why' = 'later' and rows = 20);
    foreach step in array array['mano', 'mesa', 'juntar'] loop for i in 1..20 loop r := public.leave_review('mas-cerca', step, 5, null, 'es', key1); end loop; end loop;
    reset role;
    select sum(n) into rows from private.review_visits;
    set local role anon;
    seen := seen || format('%s|it has a limit for all tools together too', r ->> 'why' = 'later' and rows = 40);
    perform set_config('request.headers', '{"x-forwarded-for":"203.0.113.8"}', true);
    seen := seen || format('%s|another connection still can', public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2) ->> 'ok' = 'true');
    perform set_config('request.headers', '{"cf-connecting-ip":"203.0.113.7","x-forwarded-for":"192.0.2.1"}', true);
    seen := seen || format('%s|the header of Cloudflare wins over the one that a visitor can write', public.leave_review('mas-cerca', 'martes', 5, null, 'es', key1) ->> 'why' = 'later');
    for i in 1..25 loop
      perform set_config('request.headers', format('{"cf-connecting-ip":"2001:db8:1:2:%s::1"}', to_hex(i * 999)), true);
      r := public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2);
    end loop;
    seen := seen || format('%s|many addresses of one IPv6 home are one connection', r ->> 'why' = 'later');
    perform set_config('request.headers', '{"cf-connecting-ip":"2001:db8:1:3::1"}', true);
    seen := seen || format('%s|the next IPv6 home is another one', public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2) ->> 'ok' = 'true');
    for i in 1..25 loop
      perform set_config('request.headers', case when i % 2 = 0 then '' else '{}' end, true);
      r := public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2);
    end loop;
    seen := seen || format('%s|visitors whose address does not arrive do not close the door for each other', r ->> 'ok' = 'true');
    perform set_config('request.headers', '{"cf-connecting-ip":"not:an:address"}', true);
    seen := seen || format('%s|a header that is no address breaks nothing', public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2) ->> 'ok' = 'true');

    reset role;
    select count(*) into rows from private.review_visits v where v.visitor = sha256(convert_to('203.0.113.7', 'UTF8')) or v.visitor = sha256('') or position(convert_to('203.0.113', 'UTF8') in v.visitor) > 0;
    seen := seen || format('%s|no address is saved, and no plain hash of one', rows = 0 and (select count(*) from private.review_visits) > 0);
    perform set_config('request.headers', '{"cf-connecting-ip":"198.51.100.70"}', true);
    set local role anon;
    rows := 0;
    for i in 1..50 loop
      perform set_config('timezone', case when i % 2 = 0 then 'Etc/GMT-14' else 'Etc/GMT+12' end, true);
      rows := rows + (public.leave_review('mas-cerca', 'ocho', 5, null, 'es', key2) ->> 'ok')::boolean::int; perform public.read_reviews('mas-cerca');
    end loop;
    perform set_config('timezone', 'UTC', true);
    reset role;
    seen := seen || format('%s|the limit holds whatever time zone the call says', rows = 20);
    update private.review_visits set n = 2000 where day = current_date;
    perform set_config('request.headers', '{"cf-connecting-ip":"198.51.100.77"}', true);
    set local role anon;
    seen := seen || format('%s|all visitors together have a limit for each day', public.leave_review('mas-cerca', 'martes', 5, null, 'es', key2) ->> 'why' = 'later');
    reset role;
    delete from private.review_visits; delete from private.review_days;
    insert into private.review_days (day) values (current_date - 1);
    insert into private.review_visits (day, visitor, tool) values (current_date - 1, 'x', 'y');
    r := public.read_reviews('mas-cerca');
    select count(*) into rows from private.review_visits where day < current_date;
    seen := seen || format('%s|the marks of yesterday and their secret go with the first call of today, also a read', rows = 0 and not exists (select 1 from private.review_days where day < current_date));
    raise exception 'take everything back';
  exception when others then
    if sqlerrm <> 'take everything back' then seen := seen || format('false|the tests stopped: %s', sqlerrm); end if;
  end;
  insert into review_tests select n, case when x like 'true|%' or x like 't|%' then 'ok' else 'FAIL' end, substr(x, strpos(x, '|') + 1) from unnest(seen) with ordinality as u(x, n);
end $$;

select n, result, test from review_tests order by n;

BEGIN;
SELECT plan(10);

INSERT INTO auth.users (id, email)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'owner@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'other@example.com');

SELECT ok(
  NOT has_table_privilege('anon', 'public.my_list', 'select,insert,update,delete'),
  'anon has no My List table privileges'
);
SELECT ok(
  has_table_privilege('authenticated', 'public.my_list', 'select,insert,delete')
  AND NOT has_table_privilege('authenticated', 'public.my_list', 'update'),
  'authenticated users receive only the operations My List needs'
);

SET LOCAL ROLE anon;
SELECT throws_ok(
  $$SELECT * FROM public.my_list$$,
  '42501',
  NULL,
  'anon cannot read My List'
);

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
SELECT lives_ok(
  $$INSERT INTO public.my_list (user_id, tmdb_id, media_type)
    VALUES ('11111111-1111-1111-1111-111111111111', 27205, 'movie')$$,
  'the owner can save a title'
);
SELECT results_eq(
  $$SELECT tmdb_id FROM public.my_list ORDER BY added_at$$,
  ARRAY[27205],
  'the owner can read the saved title'
);

SET LOCAL request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
SELECT is_empty(
  $$SELECT * FROM public.my_list$$,
  'a second user cannot read the owner’s list'
);
SELECT throws_ok(
  $$INSERT INTO public.my_list (user_id, tmdb_id, media_type)
    VALUES ('11111111-1111-1111-1111-111111111111', 680, 'movie')$$,
  '42501',
  NULL,
  'a second user cannot save a title for the owner'
);
SELECT is_empty(
  $$DELETE FROM public.my_list
    WHERE user_id = '11111111-1111-1111-1111-111111111111'
    RETURNING id$$,
  'a second user cannot remove the owner’s title'
);

SET LOCAL request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
SELECT results_eq(
  $$DELETE FROM public.my_list WHERE tmdb_id = 27205 RETURNING tmdb_id$$,
  ARRAY[27205],
  'the owner can remove their own title'
);

SELECT * FROM finish();
ROLLBACK;

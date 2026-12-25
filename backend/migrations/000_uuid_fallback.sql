-- Postgres 13+ has gen_random_uuid() built in. Older servers (shared hosting
-- often runs Postgres 10) don't, and usually won't allow CREATE EXTENSION
-- pgcrypto. So when it's missing, define a random version-4 UUID function in
-- plain SQL. On newer servers this does nothing.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'gen_random_uuid') THEN
    EXECUTE $f$
      CREATE FUNCTION gen_random_uuid() RETURNS uuid
      LANGUAGE sql VOLATILE AS $body$
        SELECT (
          lpad(to_hex((random() * 4294967295)::bigint), 8, '0') || '-' ||
          lpad(to_hex((random() * 65535)::int), 4, '0') || '-' ||
          '4' || lpad(to_hex((random() * 4095)::int), 3, '0') || '-' ||
          to_hex(8 + (random() * 3)::int) || lpad(to_hex((random() * 4095)::int), 3, '0') || '-' ||
          lpad(to_hex((random() * 281474976710655)::bigint), 12, '0')
        )::uuid
      $body$
    $f$;
  END IF;
END
$$;

#!/usr/bin/env bash
set -euo pipefail

: "${PGHOST:=127.0.0.1}"
: "${PGPORT:=5432}"
: "${PGDATABASE:=gersa_test}"
: "${PGUSER:=postgres}"
: "${PGPASSWORD:=postgres}"
export PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD

psql -v ON_ERROR_STOP=1 -f tests/postgres/video-job-fixture.sql
psql -v ON_ERROR_STOP=1 -f supabase/migrations/20261217000100_create_video_render_jobs.sql
psql -v ON_ERROR_STOP=1 -f supabase/migrations/20261218000100_video_job_reservation_gate.sql
psql -v ON_ERROR_STOP=1 -f tests/postgres/video-job-reservation.integration.sql

# Prove that two concurrent requests cannot both take the final global slot.
psql -v ON_ERROR_STOP=1 -c "truncate public.video_render_jobs; update public.video_render_job_policy set enabled=true,max_active_per_user=1,max_active_global=1 where singleton=true;"
request_a="set role service_role; select job_id,created,error_code from public.reserve_video_render_job('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','33333333-3333-4333-8333-333333333333','dddddddd-dddd-4ddd-8ddd-dddddddddddd');"
request_b="set role service_role; select job_id,created,error_code from public.reserve_video_render_job('55555555-5555-4555-8555-555555555555','66666666-6666-4666-8666-666666666666','77777777-7777-4777-8777-777777777777','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');"
psql -X -A -t -F '|' -v ON_ERROR_STOP=1 -c "$request_a" > /tmp/gersa-video-a.out &
pid_a=$!
psql -X -A -t -F '|' -v ON_ERROR_STOP=1 -c "$request_b" > /tmp/gersa-video-b.out &
pid_b=$!
wait "$pid_a"
wait "$pid_b"
created_count="$(cat /tmp/gersa-video-a.out /tmp/gersa-video-b.out | grep -c '|t|' || true)"
limit_count="$(cat /tmp/gersa-video-a.out /tmp/gersa-video-b.out | grep -c 'GLOBAL_ACTIVE_LIMIT_REACHED' || true)"
if [[ "$created_count" != "1" || "$limit_count" != "1" ]]; then
  echo "Concurrent reservation failed: created=$created_count limit_rejections=$limit_count"
  cat /tmp/gersa-video-a.out /tmp/gersa-video-b.out
  exit 1
fi
echo "PostgreSQL video reservation integration and concurrency tests passed."

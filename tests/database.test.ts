import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

// Executes the actual migrations in PostgreSQL/WASM. Only the platform-owned Auth
// and Storage catalogue is modelled here; hosted Auth/Storage APIs need a live smoke test.
const db = new PGlite();
const users = {
  admin: '00000000-0000-4000-8000-000000000001',
  author: '00000000-0000-4000-8000-000000000002',
  other: '00000000-0000-4000-8000-000000000003',
  editor: '00000000-0000-4000-8000-000000000004',
  coordinator: '00000000-0000-4000-8000-000000000005',
  publisher: '00000000-0000-4000-8000-000000000006',
  newsletterEditor: '00000000-0000-4000-8000-000000000007',
  newsletterPublisher: '00000000-0000-4000-8000-000000000008',
  finance: '00000000-0000-4000-8000-000000000009',
};
const camp = '10000000-0000-4000-8000-000000000001';
const otherCamp = '10000000-0000-4000-8000-000000000002';
const submission = '20000000-0000-4000-8000-000000000001';
const otherSubmission = '20000000-0000-4000-8000-000000000002';
const approvedSubmission = '20000000-0000-4000-8000-000000000003';
const version = '30000000-0000-4000-8000-000000000001';
const manuscript = `${users.author}/submission-a.pdf`;

async function asRole<T>(role: 'anon' | 'authenticated' | 'service_role', id: string | null, action: () => Promise<T>): Promise<T> {
  await db.exec('begin');
  try {
    await db.query("select set_config('request.jwt.claim.sub', $1, true)", [id ?? '']);
    await db.exec(`set local role ${role}`);
    return await action();
  } finally { await db.exec('rollback'); }
}
const asUser = <T>(id: string, action: () => Promise<T>) => asRole('authenticated', id, action);
const asService = <T>(action: () => Promise<T>) => asRole('service_role', null, action);

before(async () => {
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create schema auth;
    create schema storage;
    create table auth.users (
      id uuid primary key, email text unique, email_confirmed_at timestamptz,
      raw_user_meta_data jsonb not null default '{}'
    );
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    create table storage.buckets (
      id text primary key, name text, public boolean default false,
      file_size_limit bigint, allowed_mime_types text[]
    );
    create table storage.objects (
      id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, unique(bucket_id, name)
    );
    alter table storage.objects enable row level security;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;
    grant select, insert, update, delete on storage.objects to authenticated;
    grant all on storage.objects, storage.buckets to service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  for (const file of (await readdir('supabase/migrations')).filter(f => f.endsWith('.sql')).sort()) {
    try {
      await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'));
      if (file.includes('00100')) {
        const locked = await db.query<{ enabled: boolean; anonymous_read: boolean }>(
          "select c.relrowsecurity as enabled, has_table_privilege('anon',c.oid,'select') as anonymous_read from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'");
        assert.ok(locked.rows.every(row => row.enabled && !row.anonymous_read), 'Migration 1 must commit with every table already private.');
      }
    }
    catch (error) { await db.exec('rollback'); throw new Error(`Migration ${file} failed`, { cause: error }); }
  }
  for (const [name, id] of Object.entries(users)) {
    await db.query('insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,$2,now(),$3::jsonb)',
      [id, `${name.toLowerCase()}@example.org`, JSON.stringify({ full_name: name, role: 'platform_admin' })]);
  }
  await db.exec((await readFile('supabase/bootstrap-admin.sql', 'utf8')).replace('REPLACE_WITH_YOUR_CONFIRMED_ADMIN_EMAIL', 'admin@example.org'));
  for (const [user, role] of [
    [users.editor, 'research_editor'], [users.coordinator, 'camp_coordinator'], [users.publisher, 'publisher'],
    [users.newsletterEditor, 'newsletter_editor'], [users.newsletterPublisher, 'newsletter_publisher'], [users.finance, 'finance_operator'],
  ]) await db.query('insert into public.user_roles(user_id,role) values($1,$2)', [user, role]);
  await db.exec(`
    insert into public.camps(id,slug,name,token_prefix) values
      ('${camp}','camp-a','Camp A','NTH-A'), ('${otherCamp}','camp-b','Camp B','NTH-B');
    insert into public.camp_sessions(id,camp_id,label,starts_at,ends_at,registration_opens_at,registration_closes_at,capacity)
      values ('40000000-0000-4000-8000-000000000001','${camp}','Morning',now(),now()+interval '1 hour',now()-interval '1 day',now()+interval '1 day',10),
      ('40000000-0000-4000-8000-000000000002','${otherCamp}','Morning',now(),now()+interval '1 hour',now()-interval '1 day',now()+interval '1 day',10);
    insert into public.registrations(session_id,participant_name,phone,token,request_key,request_fingerprint,recovery_secret_hash)
      select id,'Test Participant','1234567890','NTH-001',gen_random_uuid(),repeat('a',64),repeat('b',64) from public.camp_sessions;
    insert into public.research_projects(id,owner_id,title) values
      ('50000000-0000-4000-8000-000000000001','${users.author}','Project A'),
      ('50000000-0000-4000-8000-000000000002','${users.other}','Project B');
    insert into public.submissions(id,author_id,title,status) values
      ('${submission}','${users.author}','Submission A','under_review'),
      ('${otherSubmission}','${users.other}','Submission B','draft'),
      ('${approvedSubmission}','${users.other}','Approved output','approved');
    insert into public.submission_versions(id,submission_id,version) values('${version}','${submission}',1);
    insert into public.submission_files(version_id,object_path,sha256,byte_size)
      values('${version}','${manuscript}',repeat('a',64),1000);
    insert into public.staff_assignments(user_id,camp_id) values('${users.coordinator}','${camp}');
    insert into public.staff_assignments(user_id,submission_id) values('${users.editor}','${submission}');
    insert into public.review_decisions(version_id,reviewer_id,decision,private_notes,author_feedback)
      values('${version}','${users.editor}','changes_requested','INTERNAL ONLY','Please clarify the methods.');
    insert into storage.objects(bucket_id,name) values('manuscripts','${manuscript}');
    insert into public.newsletter_subscribers(email,consent_source,consent_version) values('subscriber@example.org','website','v1');
    insert into public.newsletter_campaigns(issue_id,issue_revision,snapshot) values('issue-1','r1','{}');
    insert into public.contributions(amount_paise) values(100);
  `);
});
after(async () => { await db.close(); });

test('all foundation tables enforce RLS and private upload buckets have limits', async () => {
  const result = await db.query<{ relname: string; relrowsecurity: boolean }>(
    "select relname,relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'");
  assert.equal(result.rows.length, 25);
  assert.ok(result.rows.every(r => r.relrowsecurity));
  const buckets = await db.query<{ public: boolean; file_size_limit: number }>('select public,file_size_limit from storage.buckets');
  assert.equal(buckets.rows.length, 2);
  assert.ok(buckets.rows.every(b => !b.public && Number(b.file_size_limit) === 5242880));
});

test('anonymous callers cannot enumerate registrations or call privileged RPCs', async () => {
  await assert.rejects(asRole('anon', null, () => db.query('select * from public.registrations')), /permission denied/i);
  await assert.rejects(asRole('anon', null, () => db.query('select * from public.north_claim_jobs($1)', [users.author])), /permission denied/i);
});

test('signup metadata cannot grant privileged roles', async () => {
  await asUser(users.author, async () => {
    const { rows } = await db.query<{ role: string }>('select role from public.user_roles');
    assert.deepEqual(rows.map(r => r.role), ['researcher']);
  });
});

test('users can update their own display name but cannot change profile identity', async () => {
  await asUser(users.author, async () => {
    await db.query('update public.profiles set display_name=$1 where id=$2', ['Updated', users.author]);
    const result = await db.query<{ display_name: string }>('select display_name from public.profiles');
    assert.deepEqual(result.rows, [{ display_name: 'Updated' }]);
    const other = await db.query('update public.profiles set display_name=$1 where id=$2 returning id', ['Tampered', users.other]);
    assert.equal(other.rows.length, 0);
  });
  await assert.rejects(asUser(users.author, () => db.query('update public.profiles set id=$1 where id=$2', [users.other, users.author])), /permission denied/i);
});

test('roles cannot be escalated by table writes or unauthorised role assignment', async () => {
  await assert.rejects(asUser(users.author, () => db.query("insert into public.user_roles(user_id,role) values($1,'platform_admin')", [users.author])), /permission denied/i);
  await assert.rejects(asUser(users.author, () => db.query("select public.north_set_user_role($1,'publisher',true)", [users.author])), /Administrator permission/i);
});

test('administrator can grant roles with audit evidence and cannot remove the last administrator', async () => {
  await asUser(users.admin, async () => {
    await db.query("select public.north_set_user_role($1,'publisher',true)", [users.author]);
    const granted = await db.query("select role from public.user_roles where user_id=$1 and role='publisher'", [users.author]);
    assert.equal(granted.rows.length, 1);
    const audit = await db.query("select id from public.audit_events where action='role_granted' and resource_id=$1", [users.author]);
    assert.equal(audit.rows.length, 1);
  });
  await assert.rejects(asUser(users.admin, () => db.query("select public.north_set_user_role($1,'platform_admin',false)", [users.admin])), /last platform administrator/i);
});

test('authors and assigned editors see scoped submissions; publishers see approved outputs only', async () => {
  for (const [user, expected] of [[users.author, [submission]], [users.editor, [submission]], [users.publisher, [approvedSubmission]]] as const) {
    await asUser(user, async () => {
      const result = await db.query<{ id: string }>('select id from public.submissions order by id');
      assert.deepEqual(result.rows.map(row => row.id), expected);
    });
  }
  await assert.rejects(asUser(users.author, () => db.query("update public.submissions set status='approved' where id=$1", [submission])), /permission denied/i);
});

test('private editorial notes stay hidden while authors can read sanitised feedback', async () => {
  await asUser(users.author, async () => {
    assert.equal((await db.query('select * from public.review_decisions')).rows.length, 0);
    const feedback = await db.query<{ author_feedback: string }>('select * from public.north_submission_feedback($1)', [submission]);
    assert.equal(feedback.rows[0].author_feedback, 'Please clarify the methods.');
    assert.equal(JSON.stringify(feedback.rows).includes('INTERNAL ONLY'), false);
  });
  await asUser(users.other, async () => {
    assert.equal((await db.query('select * from public.north_submission_feedback($1)', [submission])).rows.length, 0);
  });
  await asUser(users.editor, async () => {
    assert.equal((await db.query<{ private_notes: string }>('select private_notes from public.review_decisions')).rows[0].private_notes, 'INTERNAL ONLY');
  });
  await assert.rejects(db.query('insert into public.staff_assignments(user_id,submission_id) values($1,$2)', [users.author, submission]), /own submission/i);
});

test('coordinators can see only their assigned camps and registrations', async () => {
  await asUser(users.coordinator, async () => {
    assert.deepEqual((await db.query<{ id: string }>('select id from public.camps')).rows.map(r => r.id), [camp]);
    assert.equal((await db.query('select * from public.registrations')).rows.length, 1);
    assert.equal((await db.query('select * from public.submissions')).rows.length, 0);
  });
  await asUser(users.author, async () => assert.equal((await db.query('select * from public.registrations')).rows.length, 0));
});

test('newsletter editors cannot read subscriber addresses; finance has no manuscript access', async () => {
  await asUser(users.newsletterEditor, async () => {
    assert.equal((await db.query('select * from public.newsletter_campaigns')).rows.length, 1);
    assert.equal((await db.query('select * from public.newsletter_subscribers')).rows.length, 0);
  });
  await asUser(users.newsletterPublisher, async () => assert.equal((await db.query('select * from public.newsletter_subscribers')).rows.length, 1));
  await asUser(users.finance, async () => {
    assert.equal((await db.query('select * from public.contributions')).rows.length, 1);
    assert.equal((await db.query('select * from public.submissions')).rows.length, 0);
    assert.equal((await db.query('select * from public.registrations')).rows.length, 0);
  });
});

test('private manuscripts are scoped to their owner and assigned editor and frozen after attachment', async () => {
  await asUser(users.other, async () => assert.equal((await db.query("select * from storage.objects where bucket_id='manuscripts'")).rows.length, 0));
  await asUser(users.editor, async () => assert.equal((await db.query("select * from storage.objects where bucket_id='manuscripts'")).rows.length, 1));
  await asUser(users.author, async () => {
    await db.query("insert into storage.objects(bucket_id,name) values('manuscripts',$1)", [`${users.author}/new.pdf`]);
    assert.equal((await db.query("delete from storage.objects where name=$1 returning id", [manuscript])).rows.length, 0);
    assert.equal((await db.query("update storage.objects set name=$1 where name=$2 returning id", [`${users.author}/tampered.pdf`, manuscript])).rows.length, 0);
  });
  await assert.rejects(asUser(users.other, () => db.query("insert into storage.objects(bucket_id,name) values('manuscripts',$1)", [`${users.author}/forged.pdf`])), /row-level security/i);
});

test('media intake requires an assigned camp and owner path', async () => {
  await asUser(users.coordinator, async () => {
    await db.query("insert into storage.objects(bucket_id,name) values('media-intake',$1)", [`${users.coordinator}/${camp}/photo.jpg`]);
  });
  await assert.rejects(asUser(users.coordinator, () => db.query("insert into storage.objects(bucket_id,name) values('media-intake',$1)", [`${users.coordinator}/${otherCamp}/photo.jpg`])), /row-level security/i);
});

test('ordinary users cannot queue or claim jobs', async () => {
  await assert.rejects(asUser(users.author, () => db.query("select public.north_enqueue_job('email','forged','{}')")), /permission denied/i);
  await assert.rejects(asUser(users.author, () => db.query('select * from public.north_claim_jobs($1)', [users.author])), /permission denied/i);
});

test('job retries preserve operation identity and stale leases cannot acknowledge reclaimed work', async () => {
  await asService(async () => {
    const first = await db.query<{ id: string }>("select * from public.north_enqueue_job('email','receipt-1','{}')");
    const repeated = await db.query<{ id: string }>("select * from public.north_enqueue_job('email','receipt-1','{}')");
    assert.equal(first.rows[0].id, repeated.rows[0].id);
    const claimed = await db.query<{ id: string; lease_id: string }>('select * from public.north_claim_jobs($1)', [users.admin]);
    assert.equal(claimed.rows.length, 1);
    assert.equal((await db.query('select * from public.north_claim_jobs($1)', [users.editor])).rows.length, 0);
    await db.query("update public.jobs set lease_until=now()-interval '1 second' where id=$1", [first.rows[0].id]);
    const reclaimed = await db.query<{ id: string; lease_id: string }>('select * from public.north_claim_jobs($1)', [users.editor]);
    assert.notEqual(reclaimed.rows[0].lease_id, claimed.rows[0].lease_id);
    assert.equal((await db.query<{ done: boolean }>('select public.north_complete_job($1,$2) as done', [first.rows[0].id, claimed.rows[0].lease_id])).rows[0].done, false);
    assert.equal((await db.query<{ done: boolean }>('select public.north_complete_job($1,$2) as done', [first.rows[0].id, reclaimed.rows[0].lease_id])).rows[0].done, true);
  });
});

test('job operation keys cannot be reused with a different payload', async () => {
  await assert.rejects(asService(async () => {
    await db.query("select public.north_enqueue_job('email','receipt-2','{}')");
    await db.query("select public.north_enqueue_job('email','receipt-2','{\"different\":true}')");
  }), /different job/i);
});

test('exhausted jobs become failed rather than being claimed forever', async () => {
  await asService(async () => {
    const queued = await db.query<{ id: string }>("select * from public.north_enqueue_job('email','receipt-3','{}')");
    await db.query('update public.jobs set max_attempts=1 where id=$1', [queued.rows[0].id]);
    const claimed = await db.query<{ id: string; lease_id: string }>('select * from public.north_claim_jobs($1)', [users.admin]);
    await db.query('select public.north_fail_job($1,$2,$3)', [claimed.rows[0].id, claimed.rows[0].lease_id, 'Provider temporarily unavailable']);
    assert.equal((await db.query<{ status: string }>('select status from public.jobs where id=$1', [queued.rows[0].id])).rows[0].status, 'failed');
    assert.equal((await db.query('select * from public.north_claim_jobs($1)', [users.admin])).rows.length, 0);
  });
});

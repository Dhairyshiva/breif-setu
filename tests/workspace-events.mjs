import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const db = new PGlite();
try {
  await db.exec(
    "create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;create function auth.uid() returns uuid language sql as $$select '00000000-0000-0000-0000-000000000001'::uuid$$;",
  );
  for (const file of fs
    .readdirSync("supabase/migrations")
    .filter((f) => f.endsWith(".sql"))
    .sort())
    await db.exec(fs.readFileSync("supabase/migrations/" + file, "utf8"));
  await db.exec(
    `
insert into auth.users values ('@1'),('@2');
insert into public.users(id,email,role) values ('@1','agency','agency'),('@2','freelancer','freelancer');
insert into projects(id,agency_id,freelancer_id,title) values ('@3','@1','@2','Website');
update projects set status='completed';
insert into communities(id,created_by,name,slug) values ('@4','@1','Community','group');
insert into community_memberships(community_id,user_id) values ('@4','@2');
insert into messages(community_id,sender_id,content) values ('@4','@2','Hello');
insert into assessments(id,created_by,title,is_published,invited_ids) values ('@5','@1','Test',true,array['@2'::uuid]);
insert into test_submissions(id,assessment_id,freelancer_id) values ('@6','@5','@2');
insert into assessment_results(submission_id,assessment_id,freelancer_id,score,max_score,passed) values ('@6','@5','@2',90,100,true);
insert into projects(id,agency_id,title) values ('@7','@1','Invite test');
grant usage on schema auth to authenticated;
grant select on users,projects,communities,assessments,test_submissions to authenticated;
set role authenticated;
insert into assessment_results(submission_id,assessment_id,freelancer_id,score,max_score,passed)
values ('@6','@5','@2',83,100,true) on conflict(submission_id) do update set score=excluded.score;
insert into workspace_invites(id,sender,recipient,project_id) values ('@8','@1','@2','@7');
reset role;
create or replace function auth.uid() returns uuid language sql as $$select '@2'::uuid$$;
set role authenticated;
do $$begin
 if not exists(select from assessment_results where score=83) then raise exception 'Score unavailable';end if;
 update assessment_results set score=100;
 if found then raise exception 'Candidate changed their score';end if;
end$$;
select public.respond_workspace_invite('@8',true);
reset role;
do $$begin if not exists(select from projects where id='@7' and freelancer_id='@2') then raise exception 'Assignment failed';end if;end$$;
create or replace function auth.uid() returns uuid language sql as $$select '@1'::uuid$$;
set role authenticated;
update workspace_events set seen=true;`.replaceAll("@", "00000000-0000-0000-0000-00000000000"),
  );
  const { rows } = await db.query("select label,seen from workspace_events");
  if (rows.length !== 8 || rows.some((row) => !row.seen)) throw Error("Unexpected agency feed");
  console.log(rows);
} catch (e) {
  console.log(e.message, e.where);
  process.exitCode = 1;
}
await db.close();

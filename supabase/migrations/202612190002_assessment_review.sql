-- Keep result writes tied to the creator and to the submitted work.
alter table public.assessment_results enable row level security;
grant select,insert,update on public.assessment_results to authenticated;
create policy assessment_review_read on public.assessment_results for select to authenticated
using (freelancer_id=auth.uid() or exists (
 select 1 from public.assessments a where a.id=assessment_results.assessment_id and a.created_by=auth.uid()
));
create policy assessment_owner_insert on public.assessment_results for insert to authenticated

with check (exists (
 select 1 from public.assessments a
 join public.test_submissions s on s.assessment_id=a.id
 where a.id=assessment_results.assessment_id and s.id=assessment_results.submission_id
 and s.freelancer_id=assessment_results.freelancer_id and a.created_by=auth.uid()
));
create policy assessment_owner_update on public.assessment_results for update to authenticated
using (exists(select 1 from public.assessments a where a.id=assessment_results.assessment_id and a.created_by=auth.uid()))
with check (exists (
 select 1 from public.assessments a
 join public.test_submissions s on s.assessment_id=a.id
 where a.id=assessment_results.assessment_id and s.id=assessment_results.submission_id
 and s.freelancer_id=assessment_results.freelancer_id and a.created_by=auth.uid()
));

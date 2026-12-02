alter table public.material_comments
  add column if not exists admin_reply text
  check (admin_reply is null or (char_length(admin_reply) between 1 and 1000 and admin_reply ~ '[^[:space:]]'));
grant update(admin_reply) on public.material_comments to authenticated;
drop policy if exists comments_admin_reply on public.material_comments;
create policy comments_admin_reply on public.material_comments
for update to authenticated
using (lower(auth.jwt() ->> 'email') = 'pastelcraft3@naver.com')
with check (lower(auth.jwt() ->> 'email') = 'pastelcraft3@naver.com');

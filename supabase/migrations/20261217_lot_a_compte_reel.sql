-- Lot A compte reel Nomadly, reste a appliquer apres l'etape 1 deja faite :
-- profils prives et handle_new_user verrouillee ne sont pas reappliques ici.
-- Ne contient aucun secret. A relire avant application, une seule fois.

begin;

-- Acceptation des conditions relisible par son proprietaire.
drop policy if exists "terms_acceptance_select_own" on public.terms_acceptance;
create policy "terms_acceptance_select_own" on public.terms_acceptance
  for select to authenticated using (auth.uid() = user_id);

-- Suppression du compte par son proprietaire, appelee depuis le site
-- apres re-saisie du mot de passe. Security definer borne a auth.uid().
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'not authenticated';
  end if;
  delete from public.terms_acceptance where user_id = moi;
  delete from public.user_roles where user_id = moi;
  delete from public.profiles where id = moi;
  delete from auth.users where id = moi;
end;
$$;

revoke execute on function public.delete_own_account() from public;
revoke execute on function public.delete_own_account() from anon;
grant execute on function public.delete_own_account() to authenticated;

commit;

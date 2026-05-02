create or replace function sync_financial_profile_from_transactions(
  p_month date default current_date
) returns financial_profiles as $$
declare
  v_user_id uuid := auth.uid();
  v_month_start date := date_trunc('month', p_month)::date;
  v_month_end date := (date_trunc('month', p_month) + interval '1 month')::date;
  v_income integer := 0;
  v_expenses jsonb := '{}'::jsonb;
  v_profile financial_profiles;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select coalesce(sum(amount), 0)::integer
    into v_income
  from transactions
  where user_id = v_user_id
    and type = 'income'
    and date >= v_month_start
    and date < v_month_end;

  select coalesce(jsonb_object_agg(category, total_amount), '{}'::jsonb)
    into v_expenses
  from (
    select category, sum(amount)::integer as total_amount
    from transactions
    where user_id = v_user_id
      and type = 'expense'
      and date >= v_month_start
      and date < v_month_end
    group by category
  ) grouped_expenses;

  insert into financial_profiles (
    user_id,
    monthly_income,
    monthly_expenses
  )
  values (
    v_user_id,
    v_income,
    v_expenses
  )
  on conflict (user_id) do update set
    monthly_income = excluded.monthly_income,
    monthly_expenses = excluded.monthly_expenses
  returning * into v_profile;

  return v_profile;
end;
$$ language plpgsql security invoker;

grant execute on function sync_financial_profile_from_transactions(date) to authenticated;

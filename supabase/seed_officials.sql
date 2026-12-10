-- Run after creating these 5 users in Supabase Authentication -> Users (Auto Confirm enabled)
update public.profiles
set role = 'official',
    full_name = 'Sanitation Officer',
    department = 'Municipal Corporation (Sanitation Wing)'
where email = 'sanitation.official@clickafix.demo';

update public.profiles
set role = 'official',
    full_name = 'Roads & Electrical Officer',
    department = 'Municipal Corporation / PWD (Roads & Electrical Wing)'
where email = 'roads.official@clickafix.demo';

update public.profiles
set role = 'official',
    full_name = 'Water & Drainage Officer',
    department = 'Water Supply & Sewerage Board'
where email = 'water.official@clickafix.demo';

update public.profiles
set role = 'official',
    full_name = 'Discom Electrical Officer',
    department = 'Electricity Distribution Company (Discom)'
where email = 'electricity.official@clickafix.demo';

update public.profiles
set role = 'official',
    full_name = 'General Grievance Officer',
    department = 'Municipal Corporation (General Grievance Cell)'
where email = 'general.official@clickafix.demo';
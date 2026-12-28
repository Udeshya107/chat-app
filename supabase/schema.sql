-- Profiles and signup trigger

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Logged-in users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- creates a profile row whenever someone signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Chat tables, Security, DM function, realtime

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now()
);

create table public.participants (
  conversation_id uuid references public.conversations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) default auth.uid(),
  content text not null check (char_length(content) > 0),
  created_at timestamptz default now()
);

create index on public.messages (conversation_id, created_at);

alter table public.conversations enable row level security;
alter table public.participants enable row level security;
alter table public.messages enable row level security;

-- helper: is the logged-in user part of this conversation?
create function public.is_participant(conv_id uuid)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.participants
    where conversation_id = conv_id and user_id = auth.uid()
  );
$$;

create policy "Members can view their conversations"
  on public.conversations for select to authenticated
  using (public.is_participant(id));

create policy "Members can view participants of their conversations"
  on public.participants for select to authenticated
  using (user_id = auth.uid() or public.is_participant(conversation_id));

create policy "Members can read messages"
  on public.messages for select to authenticated
  using (public.is_participant(conversation_id));

create policy "Members can send messages as themselves"
  on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_participant(conversation_id));

-- find or create a one-to-one chat
create function public.get_or_create_dm(other_user uuid)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  conv_id uuid;
begin
  if other_user = auth.uid() then
    raise exception 'Cannot start a chat with yourself';
  end if;

  select p1.conversation_id into conv_id
  from participants p1
  join participants p2 on p1.conversation_id = p2.conversation_id
  where p1.user_id = auth.uid()
    and p2.user_id = other_user
    and (select count(*) from participants p
         where p.conversation_id = p1.conversation_id) = 2
  limit 1;

  if conv_id is null then
    insert into conversations default values returning id into conv_id;
    insert into participants (conversation_id, user_id)
    values (conv_id, auth.uid()), (conv_id, other_user);
  end if;

  return conv_id;
end;
$$;

-- live updates for new messages
alter publication supabase_realtime add table public.messages;

-- Add unread tracking and chat list function

create function public.get_my_chats()
returns table (
  converstaion_id uuid,
  other_user_id uuid,
  username text,
  avatar_url text,
  last_message text,
  last_message_at text,
  last_sender_id uuid,
  unread_count bigint
)
language sql
stable
security definer set search_path = public
as $$ 
 select
  me.conversation_id,
  p.id,
  p.username,
  p.avatar_url,
  lm.content,
  lm.created_at,
  lm.sender_id,
  (select count(*) from messages m
    where m.conversation_id = me.conversation_id
    and m.sender_id <> auth.uid()
    and m.created_at > me.last_read_at)
from participants me
join participants other 
  on other.conversation_id = me.conversation_id
and other.user_id <> me.user_id
join profiles p on p.id = other.user_id
left join lateral (
  select m.content, m.created_at, m.sender_id
  from messages m
  where m.conversation_id = me.conversation_id
  order by m.created_at desc
  limit 1
) lm on true
where me.user_id = auth.uid()
order by coalesce(
  lm.created_at,
  (select c.created_at from conversations c where c.id = me.conversation_id)
) desc;
$$;
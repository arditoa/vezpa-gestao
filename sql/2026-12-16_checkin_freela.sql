-- Check-in do freela (link público #checkin): registra a presença e já lança a diária na folha da semana.
alter table public.pessoas add column if not exists emergencia_nome text;
alter table public.pessoas add column if not exists emergencia_tel text;
-- valores fixos da folha mensal ({"salário": 0, "plano médico": 0, "cota": 1.5}); só a gerência lê a tabela pessoas
alter table public.pessoas add column if not exists folha_padrao jsonb;

create table if not exists public.checkins (
  id bigint generated always as identity primary key,
  pessoa_id bigint not null references public.pessoas(id) on delete cascade,
  dia date not null,                       -- noite de trabalho (vira às 6h)
  em timestamptz not null default now(),
  dist int,
  disp text not null,                      -- hash do celular
  valor numeric,                           -- diária lançada por este check-in
  lancado boolean not null default false,  -- false = o dia já estava na folha
  confirmado boolean not null default false, -- a gerência confere o valor da diária
  cadastro_novo boolean not null default false,
  pix_novo boolean not null default false,
  outro_celular boolean not null default false,
  pix_sugerido jsonb,                      -- troca de Pix pedida; só vale depois que a gerência aceita
  unique (pessoa_id, dia),
  unique (disp, dia)                       -- um celular = uma pessoa por noite
);
alter table public.checkins enable row level security;
revoke all on public.checkins from anon, authenticated;
grant select on public.checkins to authenticated;
create policy "gestao ve checkins" on public.checkins for select to authenticated
  using ((select public.meu_papel()) in ('dona','gerente'));

create or replace function public.ck_norm(t text) returns text language sql immutable set search_path to 'public' as $$
  select trim(regexp_replace(regexp_replace(translate(lower(coalesce(t,'')),'áàâãäéèêëíìîïóòôõöúùûüçñ','aaaaaeeeeiiiiooooouuuucn'),'\(.*?\)','','g'),'[^a-z0-9]+',' ','g')) $$;

create or replace function public.ck_dia() returns date language sql stable set search_path to 'public' as $$
  select ((now() at time zone 'America/Sao_Paulo') - interval '6 hours')::date $$;

-- o que a página pública pode mostrar de uma pessoa: primeiro nome + inicial, função e só o final do Pix
create or replace function public.ck_ficha(p public.pessoas) returns json language sql stable set search_path to 'public' as $$
  select json_build_object('id', p.id,
    'nome', initcap(split_part(trim(p.nome),' ',1)) || coalesce(' ' || upper(left(nullif(split_part(ck_norm(p.nome),' ',2),''),1)) || '.', ''),
    'funcao', p.funcao,
    'pix', case when coalesce(p.pix_chave,'') = '' then null
                when p.pix_chave like '%@%' then 'e-mail ' || left(p.pix_chave,2) || '•••'
                else coalesce(case p.pix_tipo when 'cpf' then 'CPF' when 'cnpj' then 'CNPJ' when 'celular' then 'celular' when 'telefone' then 'celular' end,'chave') || ' final ' || right(p.pix_chave,2) end,
    'emergencia', coalesce(p.emergencia_tel,'') <> '') $$;

create or replace function public.checkin_meu(p_disp text) returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object('pessoa', ck_ficha(p), 'hoje', (select to_char(h.em at time zone 'America/Sao_Paulo','HH24:MI') from checkins h where h.pessoa_id = p.id and h.dia = ck_dia()))
  from checkins c join pessoas p on p.id = c.pessoa_id and p.ativo
  where length(p_disp) >= 20 and c.disp = encode(sha256(convert_to(p_disp,'utf8')),'hex')
  order by c.dia desc limit 1 $$;

create or replace function public.checkin_buscar(p_nome text) returns json
language sql stable security definer set search_path to 'public' as $$
  select coalesce(json_agg(ck_ficha(x.p) order by x.exato desc, x.n), '[]'::json) from (
    select p, ck_norm(p.nome) n, ck_norm(p.nome) like ck_norm(p_nome) || '%' exato
    from pessoas p where p.ativo and p.tipo = 'freela' and length(ck_norm(p_nome)) >= 3
      and ck_norm(p.nome) not like '%bonificac%'
      and split_part(ck_norm(p.nome),' ',1) like split_part(ck_norm(p_nome),' ',1) || '%'
      and length(split_part(ck_norm(p_nome),' ',1)) >= 2
    order by 3 desc, 2 limit 10) x $$;

create or replace function public.fazer_checkin(p_disp text, p_lat float8, p_lng float8, p_pessoa bigint default null, p_nome text default null,
  p_pix_tipo text default null, p_pix_chave text default null, p_pix_nome text default null, p_emerg_nome text default null, p_emerg_tel text default null)
returns json language plpgsql security definer set search_path to 'public' as $$
declare cfg jsonb; d int; dh text; v_dia date := ck_dia(); v_sem date; p pessoas; c checkins; outro text; f freelas; v numeric;
  novo boolean := false; pixnovo boolean := false; sug jsonb; outrocel boolean; lanc boolean := false;
  chave text := nullif(left(trim(p_pix_chave),140),''); en text := nullif(left(trim(p_emerg_nome),80),''); et text := nullif(left(regexp_replace(coalesce(p_emerg_tel,''),'\D','','g'),15),'');
begin
  if p_disp is null or length(p_disp) < 20 then return json_build_object('ok',false,'erro','Atualize a página e tente de novo.'); end if;
  if p_lat is null or p_lng is null then return json_build_object('ok',false,'erro','Precisamos da sua localização para o check-in. Libere o GPS e tente de novo.'); end if;
  select g.valor into cfg from config g where g.chave = 'ponto';
  d := ponto_dist(p_lat, p_lng, (cfg->>'lat')::float8, (cfg->>'lng')::float8);
  if d is null or d > coalesce((cfg->>'raio')::int,200) then
    return json_build_object('ok',false,'erro',format('Você está a %s m do bar. O check-in só funciona no Vezpa.', coalesce(d::text,'?'))); end if;
  dh := encode(sha256(convert_to(p_disp,'utf8')),'hex');
  perform pg_advisory_xact_lock(hashtext('checkin-vezpa'));

  if p_pessoa is not null then
    select * into p from pessoas where id = p_pessoa and ativo and tipo = 'freela';
    if p.id is null then return json_build_object('ok',false,'erro','Não achei esse cadastro. Fale com a gerência.'); end if;
    select * into c from checkins where pessoa_id = p.id and dia = v_dia;
    if c.id is not null then return json_build_object('ok',true,'ja',true,'nome',ck_ficha(p)->>'nome','hora',to_char(c.em at time zone 'America/Sao_Paulo','HH24:MI')); end if;
  end if;
  select ck_ficha(q)->>'nome' into outro from checkins k join pessoas q on q.id = k.pessoa_id where k.disp = dh and k.dia = v_dia;
  if outro is not null then return json_build_object('ok',false,'erro',format('Este celular já fez o check-in de %s hoje. Cada pessoa usa o próprio celular; sem celular, peça para a gerência lançar.', outro)); end if;

  if et is null and (p.id is null or coalesce(p.emergencia_tel,'') = '') then return json_build_object('ok',false,'erro','Preencha o contato de emergência.'); end if;
  if et is not null and (length(et) < 10 or en is null) then return json_build_object('ok',false,'erro','Contato de emergência: coloque o nome e o telefone com DDD.'); end if;
  if chave is null and coalesce(p.pix_chave,'') = '' then return json_build_object('ok',false,'erro','Preencha a sua chave Pix.'); end if;
  if chave is not null and (length(chave) < 8 or coalesce(p_pix_tipo,'') not in ('cpf','celular','email','cnpj','aleatoria')) then return json_build_object('ok',false,'erro','Confira a chave Pix.'); end if;

  if p.id is null then
    p_nome := left(regexp_replace(trim(coalesce(p_nome,'')),'\s+',' ','g'),80);
    if ck_norm(p_nome) !~ '^[a-z0-9]{2,} .*[a-z]' then return json_build_object('ok',false,'erro','Escreva seu nome e sobrenome.'); end if;
    if exists (select 1 from pessoas where tipo = 'freela' and ck_norm(nome) = ck_norm(p_nome)) then
      return json_build_object('ok',false,'erro','Já existe um cadastro com esse nome. Volte e toque nele na lista, ou fale com a gerência.'); end if;
    if (select count(*) from checkins where dia = v_dia and cadastro_novo) >= 15 then return json_build_object('ok',false,'erro','Muitos cadastros novos hoje. Fale com a gerência.'); end if;
    insert into pessoas(tipo,nome,valor_padrao,pix_tipo,pix_chave,pix_nome,emergencia_nome,emergencia_tel,observacao)
      values ('freela',p_nome,150,p_pix_tipo,chave,nullif(left(trim(p_pix_nome),80),''),en,et,'Cadastrou-se pelo check-in em '||to_char(v_dia,'DD/MM/YYYY')) returning * into p;
    novo := true;
  else
    if chave is not null and coalesce(p.pix_chave,'') = '' then
      update pessoas set pix_tipo = p_pix_tipo, pix_chave = chave, pix_nome = nullif(left(trim(p_pix_nome),80),'') where id = p.id; pixnovo := true;
    elsif chave is not null and chave <> p.pix_chave then
      sug := jsonb_build_object('tipo',p_pix_tipo,'chave',chave,'nome',nullif(left(trim(p_pix_nome),80),''));
    end if;
    if et is not null then update pessoas set emergencia_nome = en, emergencia_tel = et where id = p.id; end if;
  end if;
  outrocel := exists (select 1 from checkins where pessoa_id = p.id and disp <> dh) and not exists (select 1 from checkins where pessoa_id = p.id and disp = dh);

  -- folha da semana (quarta a terça)
  v_sem := v_dia - ((extract(dow from v_dia)::int - 3 + 7) % 7);
  v := coalesce(nullif(p.valor_padrao,0),150);
  if not exists (select 1 from freelas where semana_inicio = v_sem and (pessoa_id = p.id or (pessoa_id is null and ck_norm(nome) = ck_norm(p.nome))) and dias_valores ? v_dia::text) then
    select * into f from freelas where semana_inicio = v_sem and pessoa_id = p.id and status = 'a pagar' order by id limit 1 for update;
    if f.id is null then
      insert into freelas(semana_inicio,nome,funcao,pessoa_id,dias,valor,dias_valores) values (v_sem,p.nome,p.funcao,p.id,1,v,jsonb_build_object(v_dia::text,v));
    else
      update freelas set dias_valores = dias_valores || jsonb_build_object(v_dia::text,v) where id = f.id;
      perform ck_somar(f.id);
    end if;
    lanc := true;
  end if;
  insert into checkins(pessoa_id,dia,dist,disp,valor,lancado,confirmado,cadastro_novo,pix_novo,outro_celular,pix_sugerido)
    values (p.id,v_dia,d,dh,case when lanc then v end,lanc,not lanc,novo,pixnovo,outrocel,sug);
  return json_build_object('ok',true,'nome',ck_ficha(p)->>'nome','hora',to_char(now() at time zone 'America/Sao_Paulo','HH24:MI'),'pix_pendente',sug is not null);
end $$;

create or replace function public.ck_somar(p_id bigint) returns void language sql set search_path to 'public' as $$
  update freelas set dias = (select count(*) from jsonb_object_keys(dias_valores)),
    valor = coalesce((select sum(value::numeric) from jsonb_each_text(dias_valores)),0) + coalesce(bonus,0) + coalesce(ajuste,0) where id = p_id $$;

-- ===== painel =====
create or replace function public.checkin_lista(p_dia date) returns json
language sql stable security definer set search_path to 'public' as $$
  select case when meu_papel() is null then '[]'::json else coalesce(json_agg(json_build_object(
    'id',c.id,'pessoa_id',p.id,'nome',p.nome,'funcao',p.funcao,'hora',to_char(c.em at time zone 'America/Sao_Paulo','HH24:MI'),'dist',c.dist,
    'na_folha',(select sum((f.dias_valores->>c.dia::text)::numeric) from freelas f where (f.pessoa_id = p.id or (f.pessoa_id is null and ck_norm(f.nome) = ck_norm(p.nome))) and f.dias_valores ? c.dia::text),
    'ja_estava',not c.lancado,'confirmado',c.confirmado,'cadastro_novo',c.cadastro_novo,'pix_novo',c.pix_novo,'outro_celular',c.outro_celular,
    'emergencia_nome',p.emergencia_nome,'emergencia_tel',p.emergencia_tel,
    'pix_trocar',c.pix_sugerido is not null,'pix_sugerido',case when meu_papel() in ('dona','gerente') then c.pix_sugerido end) order by c.em),'[]'::json) end
  from checkins c join pessoas p on p.id = c.pessoa_id where c.dia = p_dia $$;

create or replace function public.checkin_remover(p_id bigint) returns void
language plpgsql security definer set search_path to 'public' as $$
declare c checkins; f freelas;
begin
  if meu_papel() is null or meu_papel() not in ('dona','gerente') then raise exception 'sem permissão'; end if;
  select * into c from checkins where id = p_id for update;
  if c.id is null then return; end if;
  if c.lancado then
    select * into f from freelas where pessoa_id = c.pessoa_id and dias_valores ? c.dia::text order by id limit 1 for update;
    if f.status = 'pago' then raise exception 'essa semana já foi marcada como paga'; end if;
    if f.id is not null then update freelas set dias_valores = dias_valores - c.dia::text where id = f.id; perform ck_somar(f.id); end if;
  end if;
  delete from checkins where id = p_id;
end $$;

-- Jessica confirma (ou corrige) a diária
create or replace function public.checkin_confirmar(p_id bigint, p_valor numeric) returns void
language plpgsql security definer set search_path to 'public' as $$
declare c checkins; f freelas;
begin
  if meu_papel() is null or meu_papel() not in ('dona','gerente') then raise exception 'sem permissão'; end if;
  if p_valor is null or p_valor <= 0 or p_valor > 2000 then raise exception 'confira o valor da diária'; end if;
  select * into c from checkins where id = p_id for update;
  if c.id is null then raise exception 'check-in não encontrado'; end if;
  select * into f from freelas where pessoa_id = c.pessoa_id and dias_valores ? c.dia::text order by id limit 1 for update;
  if f.id is null then raise exception 'este dia não está na folha da semana'; end if;
  if (f.dias_valores->>c.dia::text)::numeric <> p_valor then
    if f.status = 'pago' then raise exception 'essa semana já foi marcada como paga'; end if;
    update freelas set dias_valores = dias_valores || jsonb_build_object(c.dia::text,p_valor) where id = f.id; perform ck_somar(f.id);
  end if;
  update checkins set confirmado = true, valor = p_valor where id = p_id;
end $$;

create or replace function public.checkin_pix(p_id bigint, p_aceitar boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
declare c checkins;
begin
  if meu_papel() is null or meu_papel() not in ('dona','gerente') then raise exception 'sem permissão'; end if;
  select * into c from checkins where id = p_id for update;
  if c.pix_sugerido is null then return; end if;
  if p_aceitar then update pessoas set pix_tipo = c.pix_sugerido->>'tipo', pix_chave = c.pix_sugerido->>'chave', pix_nome = c.pix_sugerido->>'nome' where id = c.pessoa_id; end if;
  update checkins set pix_sugerido = null where id = p_id;
end $$;

revoke all on function public.ck_ficha(public.pessoas), public.ck_somar(bigint), public.checkin_meu(text), public.checkin_buscar(text), public.checkin_lista(date), public.checkin_remover(bigint), public.checkin_pix(bigint,boolean), public.checkin_confirmar(bigint,numeric),
  public.fazer_checkin(text,float8,float8,bigint,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.checkin_meu(text), public.checkin_buscar(text), public.fazer_checkin(text,float8,float8,bigint,text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.checkin_lista(date), public.checkin_remover(bigint), public.checkin_pix(bigint,boolean), public.checkin_confirmar(bigint,numeric) to authenticated;

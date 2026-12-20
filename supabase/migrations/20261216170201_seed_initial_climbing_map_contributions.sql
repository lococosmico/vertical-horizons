-- Initial shared map labels for the 10 researched crags.
-- These entries are explicitly source-based, not personal visit reports.
with seed(site_name,sector_name,route_name,marker_type,title,description,lat,lng,source_name,source_url) as (
 values
 ('Saint-Triphon','Mur Sud / Dentier','Coup de mine','parking','Parking · Saint-Triphon','Point de parking publié par Association Sport-Escalade. Repère d’accès pour Mur Sud / Dentier. Secteur sud, calcaire. Le topo communal répertorie Coup de mine (6a+), Initiation au dentier (5b), La glissante (5c) et Lève la jambe (6b). Données compilées depuis les sources citées, pas un compte rendu de visite personnelle.',46.29508,6.97932,'Association Sport-Escalade · Commune de Saint-Triphon','https://www.st-triphon.ch/varappe/varappe.html'),
 ('Scex du Châtelard','Secteur principal','Les chemins de traverse','parking','Parking · Scex du Châtelard','Point de parking du topo régional. Secteur orienté NE, rocher conglomérat. Les chemins de traverse (6c) et Les couleurs du Léman (6b+) figurent dans le topo; les corrections de nom/cotation ont été publiées par Association Sport-Escalade.',46.39636,6.93441,'Association Sport-Escalade · Scex du Châtelard','https://sportescalade.com/falaise/villeneuve-scex-du-chatelard/'),
 ('Clochetons de Miéville','Paroi 1 – Clochetons','Nuit sans lune','parking','Parking régional · Miéville / Clochetons','Repère de parking régional partagé avec la Falaise de Miéville; ce n’est pas un départ exact de secteur. Paroi 1 en granite, équipement P1, approche d’environ 5 minutes. Camptocamp signale un pied de site potentiellement dangereux pour les enfants. Nuit sans lune (6b+, 8 m) et Péponne Friponne (7b+, 10 m).',46.15142,7.02849,'Camptocamp · Clochetons de Miéville','https://www.camptocamp.org/waypoints/1749050/fr/les-clochetons-de-mieville'),
 ('Falaise de Miéville','Falaise principale','Terry','parking','Parking régional · Miéville / Falaise principale','Même repère de parking régional que les Clochetons; le départ exact reste à confirmer. Approche indiquée d’environ 10 minutes. Terry (D 5c>5a A0, 140 m, 6 longueurs) a été ouverte en 1982 et rééquipée en août 2011 par Plan Vertical. Ce fut un mythe (TD 6b>6b, 120 m, 4 longueurs) a été ouverte en 1985. Nombre de points et détails des relais non renseignés faute de relevé fiable.',46.15142,7.02849,'Camptocamp · Falaise de Miéville','https://www.camptocamp.org/waypoints/133897/fr/falaise-de-mieville'),
 ('Dorénaz – Gravière','Look montagne','Look montagne','parking','Parking · Dorénaz / Gravière','Parking publié par Association Sport-Escalade. Secteur Look montagne, rocher métamorphique / gneiss. Le topo liste Look montagne (5c+) et Sans soucis (6a+). L’exposition n’est pas renseignée ici : les sources divergent entre Ouest et Sud-Ouest; à confirmer localement.',46.14234,7.04727,'Association Sport-Escalade · Dorénaz Gravière','https://sportescalade.com/falaise/dorenaz-graviere/'),
 ('Miroir d’Argentine – Solalex','Paroi principale – voies de l’Y','Voie originale de l’Y','parking','Parking · Solalex / Miroir d’Argentine','Point de parking de Solalex; accès routier saisonnier à vérifier avant le départ. Approche à pied d’environ 60 minutes. Secteur NW, calcaire et terrain alpin. Voie originale de l’Y : D- 5c+>5a, environ 380 m, première ouverture documentée en 1926 et rééquipement en 1992 par les Guides vaudois. Le gardien : TD+ 6b>6b, ouvert en 2015.',46.2857779822,7.1335139686,'Camptocamp · Voie originale de l’Y','https://www.camptocamp.org/routes/53904/fr/miroir-d-argentine-voie-originale-de-l-y'),
 ('Pierre Avoi','Clochetons inférieurs','La cheminée','parking','Parking · Pierre Avoi','Point de parking repris de ClimbingAway; cheminement variable selon le secteur. Approche indicative d’environ 45 minutes pour les Clochetons inférieurs. Rocher calcaire. Camptocamp répertorie notamment Voie des écoliers (4b) et La cheminée (5b).',46.1082128844,7.2077178955,'Camptocamp · Pierre Avoi','https://www.camptocamp.org/waypoints/102480/fr/pierre-avoi'),
 ('Saint-Loup','Bain de Sang','Bain de Sang','parking','Parking · Saint-Loup','Point de parking repris de ClimbingAway. Approche d’environ 10 minutes; secteur SW et rocher calcaire. Le CAS décrit le site comme plutôt hivernal et indique des précautions saisonnières. Bain de Sang est répertoriée en 9a (première ascension documentée en 1993); Bimbaluna figure en 9a/9a+ chez ClimbingAway, cotation à confirmer sur un topo récent.',46.6707000732,6.5064997673,'Club Alpin Suisse · Saint-Loup','https://www.sac-cas.ch/fr/cabanes-et-courses/portail-des-courses-du-cas/st-loup-8817/escalade/'),
 ('Veyges – Leysin','Roc de Veyges / Jardin Perdu','botox','crag','Zone d’escalade · Veyges (parking non confirmé)','Repère cartographique approximatif du Roc de Veyges, pas un parking confirmé. Pour Jardin Perdu, Camptocamp indique environ 15 minutes depuis le cimetière de Leysin. Calcaire; site exposé à la pluie et pied de voies peu adapté aux enfants selon la fiche. La voie botox (8a) figure dans la base. La communauté peut compléter le parking et les points GPS précis.',46.32902,6.97895,'Camptocamp · Veyges (Leysin)','https://www.camptocamp.org/waypoints/130062/fr/veyges-leysin-'),
 ('Yvorne – Hivernale Viticole','Hivernale Viticole – zone B','Hivernale viticole','parking','Parking · Château Blanc / Yvorne','Point de parking Château Blanc repris de ClimbingAway. L’association signale aussi des possibilités à Yvorne, Vers-Morey ou Rhikiki. Zone B : Hivernale viticole, grande voie de 8 longueurs équipée par Christian Meillard seul. Les 14 dégaines sont une recommandation de matériel du secteur, pas le nombre de points de la voie. Parking limité : stationner uniquement sur les places autorisées.',46.3357989808,6.9582912326,'Association Sport-Escalade · Nouveautés région Aigle','https://sportescalade.com/nouveautes-region-aigle/')
),
resolved as (
 select seed.*,s.id as site_id,c.id as sector_id,r.id as route_id
 from seed
 join public.climb_map_sites s on s.site_name=seed.site_name
 left join public.climb_map_sectors c on c.site_id=s.id and c.sector_name=seed.sector_name
 left join public.climb_map_routes r on r.sector_id=c.id and lower(r.route_name)=lower(seed.route_name)
)
insert into public.climb_map_contributions
 (created_by,site_id,sector_id,route_id,marker_type,entry_basis,visibility,title,description,latitude,longitude,source_name,source_url)
select
 '04364a5a-dec2-4ea5-b935-b8fcf0980756'::uuid,site_id,sector_id,route_id,marker_type,'source_research','community',title,description,lat,lng,source_name,source_url
from resolved
where not exists (
  select 1 from public.climb_map_contributions x
  where x.created_by='04364a5a-dec2-4ea5-b935-b8fcf0980756'::uuid
    and x.site_id=resolved.site_id and x.title=resolved.title
);

-- Attach each sourced marker to one representative route where a route is known.
update public.climb_map_contributions c
set route_id=r.id, updated_at=now()
from public.climb_map_routes r
join public.climb_map_sectors sec on sec.id=r.sector_id
where c.created_by='04364a5a-dec2-4ea5-b935-b8fcf0980756'::uuid
  and c.sector_id=sec.id and c.route_id is null
  and (
    (c.site_id=(select id from public.climb_map_sites where site_name='Saint-Triphon') and r.route_name='Coup de mine')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Scex du Châtelard') and r.route_name='Les chemins de traverse')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Clochetons de Miéville') and r.route_name='Nuit sans lune')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Falaise de Miéville') and r.route_name='Terry')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Dorénaz – Gravière') and r.route_name='Look montagne')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Miroir d’Argentine – Solalex') and r.route_name='Voie originale de l’Y')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Pierre Avoi') and r.route_name='La cheminée')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Saint-Loup') and r.route_name='Bain de Sang')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Veyges – Leysin') and r.route_name='botox')
    or (c.site_id=(select id from public.climb_map_sites where site_name='Yvorne – Hivernale Viticole') and r.route_name='Hivernale viticole')
  );

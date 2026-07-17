SELECT 
	m.id as MATCHID,
	m.group as GRUPO,
	u.name as USERNAME,
	p.points as POINTS,
	m.status as STATUS,
	m."startsAt" as MATCHSTART,
	u.establecimiento as SITE
from "Match" m 
left join "Prediction" p 
on p."matchId" = m.id 
left join "User" u 
on p."userId" = u.id 
where m.status = 'FINISHED' and m."startsAt" >= '2026-07-08 12:00:00.000' and m."startsAt" <= '2026-07-16 03:00:00.000'


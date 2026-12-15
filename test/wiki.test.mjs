import { parseBiathlon, parseDartsBracket } from '../scripts/wiki.mjs';
const bia = `==Men==

===Calendar===
{|class="wikitable"
! scope="col" |Date
|-
| align="center" |1
| align="right" |26 November 2026
| rowspan=2 |{{flagicon|FIN}} [[Kontiolahti]] <small>(1)</small>
| 20 km IND
| {{flagicon|USA}} [[Campbell Wright]] 
| {{flagicon|GER}} [[Justus Strelow]] 
| {{flagicon|NOR}} [[Vetle Sjåstad Christiansen]]
| <ref>{{cite web|url=x}}</ref>
|-
| align="center" |2
| align="right" |29 November 2026
| 10 km SPR
| {{flagicon|FRA}} [[Éric Perrot]]
| {{flagicon|USA}} [[Campbell Wright]]  
| {{flagicon|SWE}} [[Sebastian Samuelsson]] 
| <ref>x</ref>
|-
| align="center" |9
| align="right" |2 January 2027
| 10 km SPR
|
|
|
|
|}

===Standings ===
{{col-begin}}
==== Overall ====
{| cellspacing="1"
!Rank
!''standings after 7 of 21 events''<ref>x</ref>
|- 
| align=center| 1 || {{flagicon|USA}} [[Campbell Wright]] [[Image:Bib Yellow.png|link=|alt=|18px]] || align=center|451
|-
| align=center| 2 || {{flagicon|FRA}} [[Éric Perrot]] || align=center|425
|}
==== Under 23 ====
| align=center| 1 || {{flagicon|POL}} [[Grzegorz Galica]] || align=center|66

==Women==

===Calendar===
|-
| align="center" |2
| align="right" |29 November 2026
| 7.5 km SPR
| {{flagicon|SWE}} [[Elvira Öberg]] 
| {{flagicon|FRA}} [[Justine Braisaz-Bouchet]] 
| {{flagicon|POL}} [[Kamila Żuk]] 
|-
| align="right" |5 December 2026
| 10 km PUR
| {{flagicon|FRA}} [[Julia Simon (biathlete)|Julia Simon]]
| {{flagicon|NOR}} [[Karoline Offigstad Knotten]]
| {{flagicon|GER}} [[Janina Hettich-Walz]]
|}
==Mixed relay==
`;
const b = parseBiathlon(bia); console.log(JSON.stringify(b.results)); console.log(JSON.stringify(b.standings));
const darts = `{{#invoke:bracket|16TeamBracket
| RD1={{nowrap|1='''First round'''<br />11–19 December}}
| RD2={{nowrap|1='''Second round'''}}
| team-width = 240
| RD1-seed01 = 1
| RD1-team01 = {{PDCFlag|Luke Littler|avg=102.10}}
| RD1-score01= 3
| RD1-seed02 = &nbsp;
| RD1-team02 = {{PDCFlag|Christian Kist|avg=91.75}}
| RD1-score02= 0
| RD1-team03 = {{PDCFlag|Joe Cullen|avg=}}
| RD1-score03=
| RD1-team04 = {{PDCFlag||avg=}}
| RD1-score04=
| RD2-team01 = {{PDCFlag|Luke Littler|avg=}}
| RD2-score01=
| RD2-team02 = {{PDCFlag||avg=}}
| RD2-score02=
}}
`;
console.log(JSON.stringify(parseDartsBracket(darts)));
const fin = `{{8TeamBracket
| RD1='''Quarter-finals'''<br>''(best of 9 sets)''<br>1 January
| RD2='''Semi-finals'''<br>2 January
| RD3='''Final'''<br>3 January
| RD1-team1  = {{PDCFlag||avg=}}
| RD1-score1 = 
| RD1-team2  = {{PDCFlag||avg=}}
| RD1-score2 = 
| RD3-team1  = {{PDCFlag||avg=}}
| RD3-team2  = {{PDCFlag||avg=}}
}}
`;
console.log(JSON.stringify(parseDartsBracket(fin + darts).map(r=>r.label+':'+r.matches.length)));
import { parseCX } from '../scripts/wiki.mjs';
const cx = `===Elite Women===
====Race results====
{| class="wikitable"
!Date
|-
| 29 November|| {{flagicon|CZE}} [[Cyklokros Tábor|Tábor]]
| 
| {{flagathlete|[[Sara Casasola]]|ITA}} || {{flagathlete|[[Marie Schreiber]]|LUX}} || {{flagathlete|[[Zoe Bäckstedt]]|GBR}}
|  
|}

====World Cup Standings====
{| class ="wikitable"
! Pos.
|-
| bgcolor="#FFFFFF" | 1
| align="left" bgcolor="#FFFFFF" | {{flag icon|ITA}} [[Sara Casasola]]
| bgcolor="#DFFFDF" | 11
! 95
|-
| bgcolor="#FFFFFF" | 2
| align="left" bgcolor="#FFFFFF" | {{flag icon|LUX}} [[Marie Schreiber]]
| bgcolor="#FFFFFF" | {{Abbr|DNS|Did not start}}
! 70
|}
===Elite Men===
`;
console.log(JSON.stringify(parseCX(cx)));

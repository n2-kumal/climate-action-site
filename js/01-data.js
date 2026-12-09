'use strict';
// 01-data.js: The numbers and the current state (MODEL).

/* ========== 1. MODEL: the data and the current state ========== */
const START = 1880;
const RAW = [-.175,-.0883,-.115,-.1733,-.285,-.335,-.3133,-.3642,-.1767,-.1075,-.355,-.2225,-.2708,-.3117,-.305,-.2258,-.1125,-.11,-.2767,-.1783,-.08,-.1567,-.2817,-.3717,-.4708,-.2583,-.2167,-.3825,-.4208,-.4833,-.4342,-.4433,-.3658,-.345,-.1533,-.1375,-.3608,-.4583,-.3,-.2783,-.2708,-.1883,-.2842,-.2683,-.2708,-.2225,-.1083,-.22,-.2025,-.36,-.1567,-.095,-.16,-.2875,-.1258,-.2008,-.15,-.0317,-.0033,-.0217,.1225,.1825,.0633,.0875,.2042,.095,-.0708,-.0283,-.1075,-.1092,-.175,-.07,.01,.0817,-.1317,-.14,-.19,.0475,.06,.03,-.025,.0558,.0308,.0533,-.1992,-.1067,-.0567,-.0242,-.0833,.0525,.0283,-.08,.0083,.1608,-.0708,-.0133,-.0967,.1783,.0667,.1642,.2567,.3217,.1392,.315,.155,.1183,.18,.3217,.3883,.2733,.4475,.4067,.2225,.2308,.3125,.445,.3325,.465,.6083,.3817,.3925,.5317,.6292,.6158,.5342,.6783,.6417,.6642,.5433,.6558,.7225,.6083,.645,.6742,.7467,.895,1.0108,.9125,.8483,.9775,1.005,.8467,.8917,1.1692,1.2817,1.1858];            // NASA °C compared with 1951–1980
// Re-base to 1880–1920, so the past and the UN's 2100 figures use a similar starting point.
const base = RAW.slice(0, 41).reduce((a, b) => a + b, 0) / 41;
const TEMPS = RAW.map(t => t - base);
const CITIES = [['Bristol',51.45,-2.59],['Lagos',6.45,3.39],['Delhi',28.61,77.21],['Sydney',-33.87,151.21],['São Paulo',-23.55,-46.63],['New York',40.71,-74.01],['Nuuk',64.18,-51.72],['Tokyo',35.68,139.69]];
const FUTURES = [
 ['Carry on as we are',2.8,'Current policies lead to about 2.8°C of warming this century.'],
 ['Keep every national pledge',2.6,'Even with every national climate pledge met, warming reaches about 2.6°C.'],
 ['Pledges plus net zero',2.1,'Adding countries’ net-zero targets holds warming to about 2.1°C.'],
 ['Cut emissions 45% by 2035',1.5,'Warming peaks near 1.7–1.8°C, then could return to 1.5°C by 2100. This needs the cut to be made from 2025 levels, and to keep going.']];
const PLEDGES = ['Ask my university where its money is invested','Email a politician about climate','Swap one regular car or plane trip','Talk about it with someone who disagrees'];

const IDS = ['start','record','place','lake-chapter','melt-chapter','tunnel-chapter','data-chapter','evidence','forest-chapter','goal','action','future','act'];
const state = { yearIndex:0, shown:0, target:0, future:null, city:null, dial:0, cities:0, hex:0, lake:0, lakeScroll:0, lakeLand:0, lakePlunge:0, wipe:.5, split:0, skyline:0, heat:.28, skyLand:0, earth:1, melt:0, meltScroll:0, meltLand:0, meltDive:0, data:0, dataScroll:0, tunnel:0, tunnelZ:-20, forest:0, forestScroll:0, forestLand:0, forestDive:0, sound:false, playing:false, view:{x:0,y:0,z:4.3,fov:35,spin:0,pitch:0} };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

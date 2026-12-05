'use strict';
function validStats(stats){return stats&&Number.isInteger(stats.seconds)&&stats.seconds>=0&&stats.seconds<=86400&&Number.isInteger(stats.deaths)&&stats.deaths>=0&&stats.deaths<=10000&&Number.isInteger(stats.memories)&&stats.memories>=0&&stats.memories<=3;}
function score(stats){return Math.max(1000,2000+stats.memories*250+Math.max(0,1000-stats.seconds*2)-stats.deaths*75);}
module.exports={validStats,score};

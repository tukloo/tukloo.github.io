const assert=require('node:assert/strict');const {score,validStats}=require('../functions/scoring');
assert.equal(score({seconds:0,deaths:0,memories:3}),3750);
assert.equal(score({seconds:100,deaths:2,memories:2}),3150);
assert.equal(score({seconds:86400,deaths:10000,memories:0}),1000);
assert(validStats({seconds:100,deaths:0,memories:3}));
for(const s of [{seconds:-1,deaths:0,memories:0},{seconds:10,deaths:0,memories:4},{seconds:10,deaths:-1,memories:2},{seconds:10.5,deaths:0,memories:0},{seconds:Infinity,deaths:0,memories:0}])assert(!validStats(s));
console.log('PASS authoritative scoring bounds and invalid-stat rejection');

import assert from 'node:assert/strict';
import {rotation,covariance,mul,transpose,cameraBasis,jacobian,project,blend,ellipse} from './dist/math.js';
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
for(const angles of [[10,-20,5],[0,0,0],[43,76,-21]]){
 const R=rotation(...angles);const I=mul(R,transpose(R));I.forEach((r,i)=>r.forEach((v,j)=>near(v,i===j?1:0)));
 const B=cameraBasis(...angles);mul(B,transpose(B)).forEach((r,i)=>r.forEach((v,j)=>near(v,i===j?1:0)));
 const S=covariance(R,[.4,.8,1.2]);S.forEach((r,i)=>r.forEach((v,j)=>near(v,S[j][i])));near(S.reduce((x,r,i)=>x+r[i],0),.16+.64+1.44);
}
const p=[.7,.3,4],J=jacobian(p,160,140),eps=1e-5;
for(let k=0;k<3;k++){const a=[...p],b=[...p];a[k]+=eps;b[k]-=eps;project(a,160,140).forEach((v,i)=>near((v-project(b,160,140)[i])/(2*eps),J[i][k],1e-6));}
const perms=[['red','green','blue'],['red','blue','green'],['green','red','blue'],['green','blue','red'],['blue','red','green'],['blue','green','red']];
assert.equal(new Set(perms.map(p=>blend(p).map(x=>x.toFixed(6)).join())).size,6);
near(ellipse([[9,0],[0,4]]).major,3);near(ellipse([[9,0],[0,4]]).minor,2);
console.log('Math checks passed: orthonormal camera frames, covariance, projection derivatives, six unique blends.');

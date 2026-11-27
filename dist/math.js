// Camera coordinates: x right, y up, z forward. Pixel y is upward in this lesson.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const transpose=a=>a[0].map((_,i)=>a.map(r=>r[i]));
export const mul=(a,b)=>a.map(r=>b[0].map((_,j)=>r.reduce((s,v,k)=>s+v*b[k][j],0)));
export const mv=(a,v)=>a.map(r=>r.reduce((s,x,i)=>s+x*v[i],0));
export function rotation(yaw,pitch,roll){
  const [y,p,r]=[yaw,pitch,roll].map(x=>x*Math.PI/180);
  const ry=[[Math.cos(y),0,Math.sin(y)],[0,1,0],[-Math.sin(y),0,Math.cos(y)]];
  const rx=[[1,0,0],[0,Math.cos(p),-Math.sin(p)],[0,Math.sin(p),Math.cos(p)]];
  const rz=[[Math.cos(r),-Math.sin(r),0],[Math.sin(r),Math.cos(r),0],[0,0,1]];
  return mul(mul(ry,rx),rz);
}
export function covariance(rot,scales){return mul(mul(rot,scales.map((s,i)=>scales.map((_,j)=>i===j?s*s:0))),transpose(rot));}
export function cameraBasis(yaw,pitch,roll){return transpose(mul(rotation(yaw,pitch,roll),[[1,0,0],[0,1,0],[0,0,-1]]));}
export function project(p,fx,fy,cx=0,cy=0){return [fx*p[0]/p[2]+cx,fy*p[1]/p[2]+cy];}
export function jacobian(p,fx,fy){const [x,y,z]=p;return [[fx/z,0,-fx*x/(z*z)],[0,fy/z,-fy*y/(z*z)]];}
export function ellipse(s){const a=s[0][0],b=s[0][1],d=s[1][1];const h=Math.hypot(a-d,2*b);return {major:Math.sqrt(Math.max(0,(a+d+h)/2)),minor:Math.sqrt(Math.max(0,(a+d-h)/2)),angle:.5*Math.atan2(2*b,a-d)*180/Math.PI};}
export const COLORS={red:{name:'珊瑚红',rgb:[1,.12,.2],alpha:.65},green:{name:'薄荷绿',rgb:[.12,.9,.55],alpha:.5},blue:{name:'湖水蓝',rgb:[.12,.38,1],alpha:.4}};
export const BACKGROUND=[.035,.055,.09];
export function blend(order){let T=1,c=[0,0,0];for(const id of order){const b=COLORS[id];c=c.map((x,k)=>x+T*b.alpha*b.rgb[k]);T*=1-b.alpha;}return c.map((x,k)=>x+T*BACKGROUND[k]);}
export const rgbCSS=c=>`rgb(${c.map(x=>Math.round(clamp(x,0,1)*255)).join(',')})`;

// Row-major A_ij = ∂v_i/∂x_j. Each column acts on one material edge.
export const axes = 'xyz';
export const derivative = n => '∂' + 'uvw'[Math.floor(n/3)] + '/∂' + axes[n%3];
export const unit = i => [0,1,2].map(j => +(i===j));
export const add = (a,b) => a.map((x,i)=>x+b[i]);
export const scale = (v,k) => v.map(x=>k*x);
export const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
export const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
export const norm = a => Math.hypot(...a);
export const normal = a => scale(a,1/norm(a));
export const column = (M,i) => [M[i],M[i+3],M[i+6]];
export const transform = (M,v) => [0,3,6].map(i=>dot(M.slice(i,i+3),v));
export const trace = M => M[0]+M[4]+M[8];
export const angle = (a,b) => Math.atan2(norm(cross(a,b)),dot(a,b));
export function split(A) {
  const T = A.map((_,n)=>A[n%3*3+Math.floor(n/3)]);
  const S = scale(add(A,T),.5);
  return [A,S,scale(add(A,scale(T,-1)),.5)];
}
export function pair(i,j) {
  const k=3-i-j;
  return {i,j,k,x:axes[i],y:axes[j],a:3*i+j,b:3*j+i,
    axis:(k===1?'−':'+')+axes[k], plane:axes[i]+axes[j]};
}

// Integrate dF/dt = M F with constant M. Scaling and squaring keeps
// the Taylor argument small even for nine simultaneous nonzero controls.
const multiply = (A,B) => A.map((_,n)=>{
  const i=n-n%3;
  return dot(A.slice(i,i+3),column(B,n%3));
});
export function flow(M,t) {
  const I = [1,0,0,0,1,0,0,0,1];
  const B = scale(M,t/16);
  let F = I, term = I;
  for(let n=1;n<=13;n++) {
    term=scale(multiply(term,B),1/n);
    F=add(F,term);
  }
  for(let n=0;n<4;n++) F=multiply(F,F);
  return F;
}

// Local Pohlhausen quartic. g = -Λ, positive for adverse pressure gradient.
// η = y/D. D is the finite matching height, distinct from δ99.
export const U = 10, D = 0.005, mu = 1.8e-5;
export const gradientUnit = mu * U / (D * D);
export function sample(z, g) {
  const r = 1-z;
  const f = z*(2 - 2*z*z + z*z*z - g*r*r*r/6);
  const slope = r*r*(2 + 4*z - g*(1-4*z)/6);
  const curvature = r*(g - (12+2*g)*z);
  return [U*f, U/D*slope, U/(D*D)*curvature];
}

export function profile(g) {
  const wall = sample(0,g);
  let lo=0, hi=1;
  for(let i=0;i<42;i++){
    const mid=(lo+hi)/2;
    if(sample(mid,g)[0]<.99*U) lo=mid;
    else hi=mid;
  }
  return {
    gradient: g*gradientUnit, wall, shear: mu*wall[1],
    inflection: g>0 ? g/(12+2*g) : null,
    delta99: D*hi, displacement: D*(.3+g/120)
  };
}


// Integrands for displacement, momentum and kinetic-energy thickness.
export function weights(z,g){
  const r=sample(z,g)[0]/U;
  return [1-r,r*(1-r),r*(1-r*r)];
}
export function integrals(g){
  const sums=[0,0,0], n=200;
  for(let k=0;k<=n;k++){
    const a=weights(k/n,g);
    const w=k===0||k===n?1:k%2?4:2;
    for(let i=0;i<3;i++) sums[i]+=w*a[i];
  }
  const [displacement,theta,energy]=sums.map(v=>v*D/(3*n));
  return {displacement,theta,energy,H:displacement/theta};
}

import{r as k,u as Me,j as ge}from"./index-BRBrXaZz.js";import{c as be,S as Ee,P as Ae,b as R,G as U,V as X,B as O,a as w,d as de,D as pe,f as me,L as he,i as Pe,j as Se,k as xe,M as Le,l as Ce,e as ke,o as Re,s as Oe,h as Te,m as N}from"./threeUtils-BEUL0b9V.js";const Ve=`
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uEnergy;
  uniform float uAssemble;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3  aScatter;
  varying vec3  vColor;
  varying float vAlpha;
  void main() {
    // each node arrives at its own moment, easing out
    float k = clamp((uAssemble - aPhase * 0.7) / 0.9, 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 3.0);
    vec3 p = mix(aScatter, position, k);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.65 + 0.35 * sin(uTime * (1.4 + uEnergy) + aPhase * 6.2831);
    gl_PointSize = aSize * twinkle * (1.0 + uEnergy * 0.35) * uPixelRatio * (9.0 / -mv.z);
    // back-facing nodes are dimmer → gives the sphere depth
    float front = smoothstep(-2.6, 2.0, mv.z + 7.0);
    vColor = mix(uColorB, uColorA, front);
    vAlpha = mix(0.25, 1.0, front) * twinkle * (0.2 + 0.8 * k);
  }
`,Be=`
  uniform float uPixelRatio;
  uniform float uEnergy;
  uniform float uPulseVis;
  uniform vec3  uColorA;
  uniform vec3  uColorP;
  attribute float aLife;
  varying vec3  vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (5.0 + uEnergy * 3.0) * uPixelRatio * (9.0 / -mv.z);
    vColor = mix(uColorA, uColorP, 0.55);
    vAlpha = (sin(aLife * 3.14159) * 0.95 + 0.05) * uPulseVis;
  }
`;function De(p,m){const h=[],a=Math.PI*(3-Math.sqrt(5));for(let o=0;o<p;o++){const l=1-o/(p-1)*2,y=Math.sqrt(1-l*l),i=a*o;h.push(new X(Math.cos(i)*y,l,Math.sin(i)*y).multiplyScalar(m))}return h}function ze(p,m=160){const h=[];for(let a=0;a<=m;a++){const o=a/m*Math.PI*2;h.push(Math.cos(o)*p,0,Math.sin(o)*p)}return new Float32Array(h)}function Ne(){const p=k.useRef(null),m=k.useRef(null),{theme:h}=Me();return k.useEffect(()=>{const a=p.current;if(!a)return;const o=be(a),l=new Ee,y=new Ae(45,1,.1,50);y.position.set(0,0,7);const i=R[document.documentElement.dataset.theme]||R.dark;let T=i;const f=new U,M=new U;f.add(M),l.add(f);const g=120,v=De(g,2.45),I=new Float32Array(g*3),W=new Float32Array(g),$=new Float32Array(g),j=new Float32Array(g*3),q=new X;v.forEach((e,t)=>{e.toArray(I,t*3),W[t]=Math.random()<.12?4.5:2+Math.random()*1.6,$[t]=Math.random(),q.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(5+Math.random()*6),q.toArray(j,t*3)});const b=new O;b.setAttribute("position",new w(I,3)),b.setAttribute("aSize",new w(W,1)),b.setAttribute("aPhase",new w($,1)),b.setAttribute("aScatter",new w(j,3));const u={uTime:{value:0},uPixelRatio:{value:o.getPixelRatio()},uEnergy:{value:0},uAssemble:{value:0},uPulseVis:{value:0},uAlpha:{value:i.alpha},uColorA:{value:i.a.clone()},uColorB:{value:i.b.clone()},uColorP:{value:i.pulse.clone()}},Z=new de({uniforms:u,vertexShader:Ve,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:i.blending});M.add(new me(b,Z));const V=[],P=v.map(()=>[]),H=new Set;v.forEach((e,t)=>{v.map((r,c)=>({j:c,d:e.distanceToSquared(r)})).filter(r=>r.j!==t).sort((r,c)=>r.d-c.d).slice(0,3).forEach(({j:r})=>{const c=t<r?`${t}-${r}`:`${r}-${t}`;H.has(c)||(H.add(c),V.push([t,r]),P[t].push(r),P[r].push(t))})});const B=new Float32Array(V.length*6);V.forEach(([e,t],r)=>{v[e].toArray(B,r*6),v[t].toArray(B,r*6+3)});const Y=new O;Y.setAttribute("position",new w(B,3));const S=new he({color:i.c,transparent:!0,opacity:i.lineOpacity,depthWrite:!1,blending:i.blending});M.add(new Pe(Y,S));const D=34,fe=Array.from({length:D},()=>{const e=Math.floor(Math.random()*g),t=P[e];return{from:e,to:t[Math.floor(Math.random()*t.length)],t:Math.random(),speed:.5+Math.random()*.9}}),J=new Float32Array(D*3),K=new Float32Array(D),E=new O;E.setAttribute("position",new w(J,3)),E.setAttribute("aLife",new w(K,1));const Q=new de({uniforms:u,vertexShader:Be,fragmentShader:pe,transparent:!0,depthWrite:!1,blending:i.blending});M.add(new me(E,Q));const ve=new X,A=[],ee=[];[{r:3.05,tiltX:1.15,tiltZ:.35,speed:.45,color:"a"},{r:3.35,tiltX:1.9,tiltZ:-.55,speed:-.3,color:"b"}].forEach(e=>{const t=new U;t.rotation.set(e.tiltX,0,e.tiltZ);const r=new O;r.setAttribute("position",new w(ze(e.r),3));const c=new he({color:i[e.color],transparent:!0,opacity:i.ringOpacity,depthWrite:!1,blending:i.blending});c.userData.key=e.color,A.push(c),t.add(new Se(r,c));const G=new xe(.07,16,16),d=new Le({color:i[e.color]});d.userData.key=e.color,A.push(d);const C=new Ce(G,d);t.add(C),ee.push({mesh:C,def:e,angle:Math.random()*Math.PI*2}),f.add(t)});const x=new ke;let z=0,L=0,te=-10,oe=0;const ne=e=>{e.pointerType==="mouse"&&(x.set(e.clientX/window.innerWidth*2-1,e.clientY/window.innerHeight*2-1),te=oe)},s=a.parentElement,ae=e=>e.pointerType==="mouse"&&(z=1),re=()=>z=0,se=()=>{L=1,F=6};window.addEventListener("pointermove",ne,{passive:!0}),s==null||s.addEventListener("pointerenter",ae),s==null||s.addEventListener("pointerleave",re),s==null||s.addEventListener("pointerdown",se);const we=Re(a,o,y);let ie=0,F=0;const le=Oe(a,(e,t,r)=>{oe=e,u.uTime.value=e;const c=1-Math.pow(.01,t);L*=Math.pow(.15,t),F*=Math.pow(.2,t);const G=Math.max(z,L);u.uEnergy.value+=(G-u.uEnergy.value)*c;const d=u.uEnergy.value,C=r?2:Math.min(e/1.6,2);u.uAssemble.value=C;const _=r?1:N((e-1.1)/.9),ye=r?1:N((e-1.6)/.8);u.uPulseVis.value=ye,S.opacity=T.lineOpacity*_*(1+d*.6),A.forEach(n=>{n.isLineBasicMaterial?n.opacity=T.ringOpacity*_:n.visible=_>.05}),f.scale.setScalar(.92+.08*N(e/1.6)+d*.05+L*.06),e-te>2.5&&x.set(Math.sin(e*.4)*.45,Math.cos(e*.33)*.35),ie+=t*(.18+d*.5+F),M.rotation.y=ie,M.rotation.z=Math.sin(e*.2)*.1,f.rotation.x+=(x.y*.35-f.rotation.x)*c*.5,f.rotation.y+=(x.x*.5-f.rotation.y)*c*.5,fe.forEach((n,ce)=>{if(n.t+=t*n.speed*(1+d*1.6),n.t>=1){const ue=P[n.to];n.from=n.to,n.to=ue[Math.floor(Math.random()*ue.length)],n.t=0}ve.lerpVectors(v[n.from],v[n.to],n.t).toArray(J,ce*3),K[ce]=n.t}),E.attributes.position.needsUpdate=!0,E.attributes.aLife.needsUpdate=!0,ee.forEach(n=>{n.angle+=t*n.def.speed*(1+d*1.5),n.mesh.position.set(Math.cos(n.angle)*n.def.r,0,Math.sin(n.angle)*n.def.r)}),o.render(l,y)});return m.current={shared:u,lineMat:S,ringMats:A,blended:[Z,Q,S,...A.filter(e=>e.isLineBasicMaterial)],renderOnce:le.renderOnce,setPalette:e=>T=e},()=>{le.stop(),we(),window.removeEventListener("pointermove",ne),s==null||s.removeEventListener("pointerenter",ae),s==null||s.removeEventListener("pointerleave",re),s==null||s.removeEventListener("pointerdown",se),Te(l),o.dispose(),o.domElement.remove(),m.current=null}},[]),k.useEffect(()=>{const a=m.current;if(!a)return;const o=R[h]||R.dark;a.shared.uColorA.value.copy(o.a),a.shared.uColorB.value.copy(o.b),a.shared.uColorP.value.copy(o.pulse),a.shared.uAlpha.value=o.alpha,a.setPalette(o),a.lineMat.color.copy(o.c),a.lineMat.opacity=o.lineOpacity,a.ringMats.forEach(l=>{l.color.copy(o[l.userData.key]),l.isLineBasicMaterial&&(l.opacity=o.ringOpacity)}),a.blended.forEach(l=>{l.blending=o.blending,l.needsUpdate=!0}),a.renderOnce()},[h]),ge.jsx("div",{ref:p,className:"hero-orb-canvas","aria-hidden":"true"})}export{Ne as default};

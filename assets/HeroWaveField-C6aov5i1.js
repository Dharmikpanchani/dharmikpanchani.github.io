import{r as h,u as U,j as q}from"./index-BRBrXaZz.js";import{c as J,S as K,P as Q,V as w,B as Z,a as D,b as g,d as $,D as ee,e as p,f as oe,R as te,g as ne,o as re,s as ae,h as se}from"./threeUtils-BEUL0b9V.js";const ie=`
  uniform float uTime;
  uniform float uIntro;
  uniform float uPixelRatio;
  uniform vec2  uMouse;
  uniform float uMouseStrength;
  uniform vec2  uShockPos;
  uniform float uShockAge;
  uniform float uScroll;
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uColorC;
  attribute float aRand;
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;

    // Layered travelling waves → organic "data ocean"
    float w = sin(p.x * 0.32 + uTime * 0.7) * 0.55
            + cos(p.z * 0.42 + uTime * 0.55) * 0.45
            + sin((p.x + p.z) * 0.18 + uTime * 0.35) * 0.5
            + sin(p.x * 1.1 - p.z * 0.7 + uTime * 1.3) * 0.08;

    // Ripple radiating from the cursor
    float d = distance(p.xz, uMouse);
    float ripple = sin(d * 1.5 - uTime * 3.2) * exp(-d * 0.32) * 1.1 * uMouseStrength;
    // Lift under the cursor
    ripple += exp(-d * d * 0.08) * 0.9 * uMouseStrength;

    // Shockwave ring from a click / tap
    float sd = distance(p.xz, uShockPos);
    float front = uShockAge * 11.0;
    float ring = exp(-pow(sd - front, 2.0) * 0.35) * exp(-uShockAge * 1.1) * 1.8;
    ripple += ring;

    float h = (w * (1.0 + uScroll * 0.8) + ripple) * uIntro;
    p.y += h;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    gl_PointSize = min((1.6 + aRand * 1.8 + max(ripple, 0.0) * 1.2) * (11.0 / depth), 6.5) * uPixelRatio;

    float k = smoothstep(-1.3, 1.5, h);
    vec3 col = mix(uColorB, uColorA, k);
    col = mix(col, uColorC, smoothstep(0.6, 1.0, aRand) * 0.6);
    vColor = col;

    float fadeFar  = smoothstep(38.0, 10.0, depth);
    float fadeSide = smoothstep(30.0, 18.0, abs(p.x));
    vAlpha = fadeFar * fadeSide * (0.3 + 0.7 * k) * uIntro;
  }
`;function ce(){const E=h.useRef(null),S=h.useRef(null),{theme:k}=U();return h.useEffect(()=>{const t=E.current;if(!t)return;const r=J(t),x=new K,a=new Q(55,1,.1,100),C=new w(0,3.4,10),P=new w(0,0,-4);a.position.copy(C),a.lookAt(P);const b=window.innerWidth<768,M=b?110:190,A=b?50:75,_=64,H=36,T=M*A,d=new Float32Array(T*3),L=new Float32Array(T);let u=0;for(let e=0;e<A;e++)for(let o=0;o<M;o++)d[u*3]=(o/(M-1)-.5)*_+(Math.random()-.5)*.15,d[u*3+1]=0,d[u*3+2]=6-e/(A-1)*H+(Math.random()-.5)*.15,L[u]=Math.random(),u++;const y=new Z;y.setAttribute("position",new D(d,3)),y.setAttribute("aRand",new D(L,1));const c=g[document.documentElement.dataset.theme]||g.dark,n={uTime:{value:0},uIntro:{value:0},uPixelRatio:{value:r.getPixelRatio()},uMouse:{value:new p(0,-6)},uMouseStrength:{value:0},uShockPos:{value:new p(0,-6)},uShockAge:{value:99},uScroll:{value:0},uColorA:{value:c.a.clone()},uColorB:{value:c.b.clone()},uColorC:{value:c.c.clone()},uAlpha:{value:c.alpha}},z=new $({uniforms:n,vertexShader:ie,fragmentShader:ee,transparent:!0,depthWrite:!1,blending:c.blending});x.add(new oe(y,z));const m=new te,B=new ne(new w(0,1,0),0),s=new p,i=new w,R=new p(0,-6),v=new p;let l=0,F=-10,O=0;const Y=e=>{const o=t.getBoundingClientRect();if(e.clientY<o.top||e.clientY>o.bottom){l=0;return}s.set((e.clientX-o.left)/o.width*2-1,-((e.clientY-o.top)/o.height)*2+1),v.set(s.x,s.y),m.setFromCamera(s,a),m.ray.intersectPlane(B,i)?(R.set(i.x,i.z),l=1):l=.4,e.pointerType==="mouse"&&(F=O)},I=e=>{const o=t.getBoundingClientRect();e.clientY<o.top||e.clientY>o.bottom||(s.set((e.clientX-o.left)/o.width*2-1,-((e.clientY-o.top)/o.height)*2+1),m.setFromCamera(s,a),m.ray.intersectPlane(B,i)||i.set(s.x*8,0,-6),n.uShockPos.value.set(i.x,i.z),n.uShockAge.value=0)},V=()=>{n.uScroll.value=Math.min(window.scrollY/(t.clientHeight||1),1)},W=()=>l=0;window.addEventListener("pointermove",Y,{passive:!0}),window.addEventListener("pointerdown",I,{passive:!0}),window.addEventListener("scroll",V,{passive:!0}),document.addEventListener("pointerleave",W);const N=re(t,r,a),j=ae(t,(e,o,X)=>{n.uTime.value=e,O=e,n.uShockAge.value+=o,e-F>2.5&&(R.set(Math.sin(e*.23)*9,-5+Math.cos(e*.31)*5),l=.65,v.set(Math.sin(e*.17)*.5,0)),n.uIntro.value=X?1:Math.min(1,n.uIntro.value+o*.6);const f=1-Math.pow(.002,o);n.uMouse.value.lerp(R,f),n.uMouseStrength.value+=(l-n.uMouseStrength.value)*f*.6,a.position.x+=(C.x+v.x*1.2-a.position.x)*f*.5;const G=n.uScroll.value;a.position.y+=(C.y+v.y*.5+G*2.2-a.position.y)*f*.5,a.lookAt(P),r.render(x,a)});return S.current={uniforms:n,material:z,renderOnce:j.renderOnce},()=>{j.stop(),N(),window.removeEventListener("pointermove",Y),window.removeEventListener("pointerdown",I),window.removeEventListener("scroll",V),document.removeEventListener("pointerleave",W),se(x),r.dispose(),r.domElement.remove(),S.current=null}},[]),h.useEffect(()=>{const t=S.current;if(!t)return;const r=g[k]||g.dark;t.uniforms.uColorA.value.copy(r.a),t.uniforms.uColorB.value.copy(r.b),t.uniforms.uColorC.value.copy(r.c),t.uniforms.uAlpha.value=r.alpha,t.material.blending=r.blending,t.material.needsUpdate=!0,t.renderOnce()},[k]),q.jsx("div",{ref:E,className:"hero-wave-canvas","aria-hidden":"true"})}export{ce as default};

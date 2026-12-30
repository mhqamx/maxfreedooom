import{g as Ye,d as Pt,p as ge,s as Ae,a as Dt,o as Ft,b as jt,r as me,w as Tt,c as Ot,e as Wt,f as k,h as E,i as h,j as De,_ as Fe,k as J,l as It,m as ie,F as re,n as Se,q as Me,t as F,u as ae,v as _e,x as Xe,y as at,z as rt,A as N,B as Gt,C as Rt,D as Vt,E as Ht,G as Nt,H as Yt}from"./index-0-maqOil.js";import{S as Re,U as Ve,W as Xt,O as Zt}from"./OrbitControls-C9A6Td0k.js";import{G as bt,S as $t,M as Ue,a as He,T as Jt,b as St,C as Kt,P as Qt,A as Mt,R as qt,D as en,c as tn,d as nn,e as sn,L as on,f as an,I as rn,F as ke,g as Qe,h as ye,W as ln,B as tt,i as _t,V as K,U as At,j as zt,k as Le,l as cn,m as dn,n as kt,o as un,O as fn,p as pn,q as hn,r as mn,s as lt,t as ct,u as dt}from"./three-core-CmyC2Jqs.js";const{sin:W,cos:ze,abs:le,floor:ce,PI:Ne,exp:nt}=Math,Ee=2*Ne,st=s=>Math.min(1,Math.max(0,s)),qe=s=>s*s*(3-2*s),B=(s,e,t)=>qe(st((t-s)/(e-s))),fe=(s,e,t)=>s+(e-s)*t;function P(s,e,t){t=st(t);const o=fe(s>>16,e>>16,t),n=fe(s>>8&255,e>>8&255,t),r=fe(s&255,e&255,t);return o<<16|n<<8|r}function Et(s,e,t=!0){const o=new Uint8Array(s*e*4),n=new tn(o,s,e);return n.colorSpace=nn,t&&(n.wrapS=sn),n.generateMipmaps=!0,n.minFilter=on,n.magFilter=an,n.anisotropy=4,n.needsUpdate=!0,{map:n,set:(a,i,l=1)=>{o[4*a]=i>>16,o[4*a+1]=i>>8,o[4*a+2]=i,o[4*a+3]=255*st(l)},data:o}}function Ct(s){return()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296}const je=Float32Array.from({length:256*256},Ct(35119));function ue(s,e,t){const o=s*t,n=e*t,r=ce(o),a=ce(n),i=r&t-1,l=r+1&t-1,f=(a&255)*256,u=(a+1&255)*256,d=qe(o-r);return fe(fe(je[f+i],je[f+l],d),fe(je[u+i],je[u+l],d),qe(n-a))}function et(s,e){return .45*ue(s,e,16)+.28*ue(s,e,32)+.17*ue(s,e,64)+.1*ue(s,e,128)}const vn=[[-17,15,-12,28,-6,35,10,37,24,32,33,31,43,12,51,11,43,-1,40,-15,33,-23,27,-34,18,-35,12,-18,9,-4,10,5,1,6,-9,5],[-10,36,-9,44,-1,47,6,54,12,57,5,60,19,70,33,68,41,63,75,73,100,76,143,72,179,67,159,56,137,54,128,38,118,23,106,16,104,4,95,20,86,22,78,7,69,23,58,26,51,15,43,13,35,31,32,41,23,40,12,44,7,41,1,42],[-165,69,-149,71,-123,69,-104,72,-87,69,-82,59,-64,58,-55,50,-75,39,-81,26,-88,30,-96,24,-89,18,-80,8,-92,13,-105,22,-116,31,-126,47,-132,56,-151,60,-166,56],[-81,8,-71,12,-61,9,-50,2,-35,-6,-41,-19,-52,-28,-62,-40,-67,-55,-74,-47,-71,-31,-80,-9],[112,-22,125,-14,134,-13,143,-10,153,-26,146,-39,130,-31,115,-35],[-72,78,-44,84,-18,80,-22,69,-46,60,-53,69],[-7,50,-5,58,1,52],[44,-15,51,-13,47,-25,43,-24],[95,5,103,-1,107,-7,119,-8,117,1,111,6],[132,33,142,43,140,35]];function gn(s,e){const t=new Uint8Array(s*e);for(let o=0;o<e;o++){const n=(o+.5)*180/e-90;for(const r of vn){const a=[];for(let i=0,l=r.length-2;i<r.length;l=i,i+=2)r[i+1]>n!=r[l+1]>n&&a.push(fe(r[i],r[l],(n-r[i+1])/(r[l+1]-r[i+1])));a.sort((i,l)=>i-l);for(let i=0;i<a.length;i+=2)for(let l=ce((a[i]+180)*s/360);l<ce((a[i+1]+180)*s/360);l++)t[o*s+l]=1}}return t}function yn(s,e,t,o,n,r,a){const i=ce((o+.28+.021*(r-.5)+1)*e)%e,l=Math.min(t-1,Math.max(0,ce((n+.04*(a-.5))*t))),f=(n-.5)*180,u=B(14,25,le(f)+12*(r-.5))*B(40,30,le(f)-14*(a-.5)),d=P(535414,2595023,.17+.71*a+.14*ze(f*.052)),p=P(P(3374405,11322978,r),15452033,u*.94),y=B(67,76,le(f)+13*(a-.5)-(f>0?7:0)),v=P(s[l*e+i]?p:d,14808831,y),w=n+.027*W(Ee*3*o+n*22)+.11*(a-.5),g=.78*et(o+.065*W(n*26)+.079*(a-.5),w*1.8+.12*(r-.5))+.22*ue(o,n,128);return P(v,16187391,.92*B(.494,.686,g))}function xn(s,e,t,o,n){const r=(t-.5)*Ne,a=.005*W(20*r+Ee*e*4)+.012*(o-.5)+.004*(n-.5),i=r+a,l=.5+.27*ze(21*i)+.14*W(51*i)+.09*ze(157*i);if(s==="saturn"){const b=.33+.27*l+.25*ze(i*8)+.2*n;return P(P(11237710,16770211,b),9471865,B(.88,1.5,le(i)))}if(s==="uranus")return P(5222851,12121838,.56+.25*W(3*i)+.13*l+.05*n);const f=(e-.205)*Ee,u=r+.37,d=Math.sqrt(f*f*22+u*u*87);if(s==="neptune"){const b=P(1324162,5349375,.42*l+.23*n+.25+.21*W(5*i)),A=B(.68,.82,.45*o+.55*n+.12*W(28*i))*.69;return P(P(b,599418,B(1,.4,d)*.8),11331839,A)}const p=i+.09*nt(-.73*d*d)*W(8*f)+.036*(n-.5)+.012*W(19*i+Ee*e*8),y=B(.095,.175,le(p))*B(.41,.31,le(p)),v=W(p*47+1.4*o)+.51*ze(143*i+5*n);let w=P(16772040,11032882,.64*y+.27*B(.46,1,le(i))+.11*v+.42*o-.11);w=P(w,16773070,.8*B(1.5,.98,d));const g=.37+.26*W(9*d+19*f+4*o)+.68*(n-.5);return P(w,P(12007453,16755819,g),B(1.14,.61,d+.23*(n-.5)))}function wn(s,e,t,o){const n=Ct(11023);for(let r=0;r<(o?460:135);r++){const a=t*(.09+.82*n()),i=e*n(),l=1.1+Math.pow(n(),4)*t*.06,f=W(a/t*Ne),u=(o?.42:.15)*(.46+n()*.54);for(let d=ce(a-1.3*l);d<a+1.3*l;d++)for(let p=ce(i-1.3*l/f);p<i+1.3*l/f;p++){const y=Math.sqrt(((p-i)*f)**2+(d-a)**2)/l,v=u*(.81*nt(-58*(y-.92)**2)-.65*B(.9,.5,y)),w=4*(d*e+(p+e)%e);for(let g=w;g<w+3;g++)s[g]=Math.min(255,s[g]*(1+v))}}}function bn(s){const e=s==="earth"||s==="jupiter"||s==="sun"?512:256,t=e/2,{map:o,set:n,data:r}=Et(e,t),a=s==="earth"?gn(e,t):null;for(let i=0;i<t;i++)for(let l=0;l<e;l++){const f=(l+.5)/e,u=(i+.5)/t,d=ue(f,u,8),p=et(f,u),y=ue(f,u,256);let v;if(s==="sun"){const w=.67*p+.25*y+.08*d;v=P(16740897,16772500,B(.24,.73,w))}else if(s==="mercury")v=P(5786954,14605007,.34*d+.65*p+.32*y-.1);else if(s==="venus"){const w=et(f,u+.071*W(9*u+Ee*f)+.1*(p-.5));v=P(11426084,16773046,.39*w+.41*d+.23+.15*W(32*u+8*w))}else if(a)v=yn(a,e,t,f,u,d,p);else if(s==="mars"){const w=P(8466460,16752230,B(.25,.68,.48*d+.4*p+.12*y));v=P(w,16771276,B(.392,.444,le(u-.5)+.048*(d-.5)))}else v=xn(s,f,u,d,p);n(i*e+l,v)}return(s==="mercury"||s==="mars")&&wn(r,e,t,s==="mercury"),o}function Sn(s){const e=new Ue(new Qt(6*s,6*s),new He({transparent:!0,depthWrite:!1,blending:Mt,vertexShader:`
      varying vec2 point;
      void main(){
        point=(uv-.5)*6.;
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*center;
      }`,fragmentShader:`
      varying vec2 point;
      void main(){
        float a=atan(point.y,point.x);
        float r=max(0.,length(point)-1.);
        float rays=.82+.09*sin(17.*a+sin(a*13.))+.06*cos(36.*a)+.03*sin(83.*a);
        float glow=.71*exp(-r*11.)+.35*exp(-r*2.1)*rays;
        gl_FragColor=vec4(mix(vec3(1.,.5,.12),vec3(1.,.22,.022),smoothstep(.0,.35,r)),
                         glow*(1.-smoothstep(1.1,1.98,r)));
        #include <colorspace_fragment>
      }`}));return e.raycast=()=>{},e}function Mn(s){return new He({uniforms:{surface:{value:s}},vertexShader:`
      varying vec2 coord;
      varying vec3 face,eye;
      void main(){
        coord=uv;
        face=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=isOrthographic?vec3(0.,0.,1.):-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      uniform sampler2D surface;
      varying vec2 coord;
      varying vec3 face,eye;
      void main(){
        float angle=max(0.,dot(normalize(eye),normalize(face)));
        vec3 base=texture2D(surface,coord).rgb;
        vec3 center=mix(base,vec3(1.,.97,.68),.68*pow(angle,1.7));
        gl_FragColor=vec4(mix(vec3(1.,.18,.015),center,smoothstep(0.,.64,angle)),1.);
        #include <colorspace_fragment>
      }`})}const _n={earth:5819135,venus:16764792,mars:15433818,jupiter:16764571,saturn:16771500,uranus:9170687,neptune:6658559};function An(s,e){const t=new St({map:e,emissiveMap:e,emissive:16777215,emissiveIntensity:.054}),o=_n[s];return o!==void 0&&(t.onBeforeCompile=n=>{n.uniforms.rimTint={value:new Kt(o).multiplyScalar(s==="earth"?.64:.23)},n.fragmentShader=`uniform vec3 rimTint;
`+n.fragmentShader.replace("#include <opaque_fragment>",`
        float viewCos=clamp(dot(normal,geometryViewDir),0.,1.);
        outgoingLight+=rimTint*pow(1.-viewCos,3.5);
        #include <opaque_fragment>`)}),t}function zn(s){const{map:t,set:o}=Et(512,1,!1);for(let f=0;f<512;f++){const u=1.18+1.12*(f+.5)/512,d=.43*W(u*106)+.16*W(u*253)+.19*W(u*450)+.21*W(u*37),p=.28*B(1.18,1.32,u)*B(1.58,1.49,u),y=B(1.49,1.56,u)*B(1.946,1.922,u),v=.77*B(2,2.032,u)*B(2.29,2.26,u),w=1-.76*nt(-((u-2.21)**2)*13e3),g=P(9597531,16772032,.4+.38*y+.18*v+.26*d);o(f,g,(p+y+v)*w*(.928+.14*d))}const n=new qt(1.18*s,2.3*s,128),r=n.getAttribute("position"),a=n.getAttribute("uv");for(let f=0;f<r.count;f++){const u=Math.hypot(r.getX(f),r.getY(f));a.setXY(f,(u/s-1.18)/1.12,.5)}const i=new St({map:t,emissiveMap:t,emissive:16777215,emissiveIntensity:.44,transparent:!0,side:en,depthWrite:!1});i.forceSinglePass=!0;const l=new Ue(n,i);return l.rotation.x=-Ne/2,l}function kn(s,e){const t=new bt;t.name=s;const o=bn(s),n=s==="sun",r=new $t(e,n?64:48,n?40:32),a=new Ue(r,n?Mn(o):An(s,o));return t.add(a),n&&t.add(Sn(e)),t.rotation.set(.59,0,.26,"ZXY"),s==="saturn"?(a.add(zn(e)),a.rotation.set(-.24,0,-.38,"ZXY")):s==="uranus"?a.rotation.z=1.38:s==="earth"?a.rotation.z=.26:s==="mars"?a.rotation.set(.04,0,-.12,"ZXY"):n||(a.rotation.z=-.11),t}function En(s){const e=new Set;s.traverse(t=>{if(!(t instanceof Ue))return;t.geometry.dispose();const o=t.material;if(o instanceof He){const n=o.uniforms.surface?.value;n instanceof Jt&&e.add(n)}else o.map&&e.add(o.map);o.dispose()});for(const t of e)t.dispose();s.clear()}const ut=new tt,Te=new K;class Ut extends rn{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],t=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new ke(e,3)),this.setAttribute("uv",new ke(t,2))}applyMatrix4(e){const t=this.attributes.instanceStart,o=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),o.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const o=new Qe(t,6,1);return this.setAttribute("instanceStart",new ye(o,3,0)),this.setAttribute("instanceEnd",new ye(o,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const o=new Qe(t,6,1);return this.setAttribute("instanceColorStart",new ye(o,3,0)),this.setAttribute("instanceColorEnd",new ye(o,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new ln(e.geometry)),this}fromLineSegments(e){const t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tt);const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),ut.setFromBufferAttribute(t),this.boundingBox.union(ut))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _t),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){const o=this.boundingSphere.center;this.boundingBox.getCenter(o);let n=0;for(let r=0,a=e.count;r<a;r++)Te.fromBufferAttribute(e,r),n=Math.max(n,o.distanceToSquared(Te)),Te.fromBufferAttribute(t,r),n=Math.max(n,o.distanceToSquared(Te));this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}}Ve.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new zt(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Re.line={uniforms:At.merge([Ve.common,Ve.fog,Ve.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class ot extends He{constructor(e){super({type:"LineMaterial",uniforms:At.clone(Re.line.uniforms),vertexShader:Re.line.vertexShader,fragmentShader:Re.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}const Ze=new Le,ft=new K,pt=new K,G=new Le,R=new Le,Q=new Le,$e=new K,Je=new dn,V=new cn,ht=new K,Oe=new tt,We=new _t,q=new Le;let ee,pe;function mt(s,e,t){return q.set(0,0,-e,1).applyMatrix4(s.projectionMatrix),q.multiplyScalar(1/q.w),q.x=pe/t.width,q.y=pe/t.height,q.applyMatrix4(s.projectionMatrixInverse),q.multiplyScalar(1/q.w),Math.abs(Math.max(q.x,q.y))}function Cn(s,e){const t=s.matrixWorld,o=s.geometry,n=o.attributes.instanceStart,r=o.attributes.instanceEnd,a=Math.min(o.instanceCount,n.count);for(let i=0,l=a;i<l;i++){V.start.fromBufferAttribute(n,i),V.end.fromBufferAttribute(r,i),V.applyMatrix4(t);const f=new K,u=new K;ee.distanceSqToSegment(V.start,V.end,u,f),u.distanceTo(f)<pe*.5&&e.push({point:u,pointOnLine:f,distance:ee.origin.distanceTo(u),object:s,face:null,faceIndex:i,uv:null,uv1:null})}}function Un(s,e,t){const o=e.projectionMatrix,r=s.material.resolution,a=s.matrixWorld,i=s.geometry,l=i.attributes.instanceStart,f=i.attributes.instanceEnd,u=Math.min(i.instanceCount,l.count),d=-e.near;ee.at(1,Q),Q.w=1,Q.applyMatrix4(e.matrixWorldInverse),Q.applyMatrix4(o),Q.multiplyScalar(1/Q.w),Q.x*=r.x/2,Q.y*=r.y/2,Q.z=0,$e.copy(Q),Je.multiplyMatrices(e.matrixWorldInverse,a);for(let p=0,y=u;p<y;p++){if(G.fromBufferAttribute(l,p),R.fromBufferAttribute(f,p),G.w=1,R.w=1,G.applyMatrix4(Je),R.applyMatrix4(Je),G.z>d&&R.z>d)continue;if(G.z>d){const z=G.z-R.z,M=(G.z-d)/z;G.lerp(R,M)}else if(R.z>d){const z=R.z-G.z,M=(R.z-d)/z;R.lerp(G,M)}G.applyMatrix4(o),R.applyMatrix4(o),G.multiplyScalar(1/G.w),R.multiplyScalar(1/R.w),G.x*=r.x/2,G.y*=r.y/2,R.x*=r.x/2,R.y*=r.y/2,V.start.copy(G),V.start.z=0,V.end.copy(R),V.end.z=0;const w=V.closestPointToPointParameter($e,!0);V.at(w,ht);const g=kt.lerp(G.z,R.z,w),b=g>=-1&&g<=1,A=$e.distanceTo(ht)<pe*.5;if(b&&A){V.start.fromBufferAttribute(l,p),V.end.fromBufferAttribute(f,p),V.start.applyMatrix4(a),V.end.applyMatrix4(a);const z=new K,M=new K;ee.distanceSqToSegment(V.start,V.end,M,z),t.push({point:M,pointOnLine:z,distance:ee.origin.distanceTo(M),object:s,face:null,faceIndex:p,uv:null,uv1:null})}}}class Ln extends Ue{constructor(e=new Ut,t=new ot({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,t=e.attributes.instanceStart,o=e.attributes.instanceEnd,n=new Float32Array(2*t.count);for(let a=0,i=0,l=t.count;a<l;a++,i+=2)ft.fromBufferAttribute(t,a),pt.fromBufferAttribute(o,a),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+ft.distanceTo(pt);const r=new Qe(n,2,1);return e.setAttribute("instanceDistanceStart",new ye(r,1,0)),e.setAttribute("instanceDistanceEnd",new ye(r,1,1)),this}raycast(e,t){const o=this.material.worldUnits,n=e.camera;n===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const r=e.params.Line2!==void 0&&e.params.Line2.threshold||0;ee=e.ray;const a=this.matrixWorld,i=this.geometry,l=this.material;pe=l.linewidth+r,i.boundingSphere===null&&i.computeBoundingSphere(),We.copy(i.boundingSphere).applyMatrix4(a);let f;if(o)f=pe*.5;else{const d=Math.max(n.near,We.distanceToPoint(ee.origin));f=mt(n,d,l.resolution)}if(We.radius+=f,ee.intersectsSphere(We)===!1)return;i.boundingBox===null&&i.computeBoundingBox(),Oe.copy(i.boundingBox).applyMatrix4(a);let u;if(o)u=pe*.5;else{const d=Math.max(n.near,Oe.distanceToPoint(ee.origin));u=mt(n,d,l.resolution)}Oe.expandByScalar(u),ee.intersectsBox(Oe)!==!1&&(o?Cn(this,t):Un(this,n,t))}onBeforeRender(e){const t=this.material.uniforms;t&&t.resolution&&(e.getViewport(Ze),this.material.uniforms.resolution.value.set(Ze.z,Ze.w))}}class Lt extends Ut{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){const t=e.length-3,o=new Float32Array(2*t);for(let n=0;n<t;n+=3)o[2*n]=e[n],o[2*n+1]=e[n+1],o[2*n+2]=e[n+2],o[2*n+3]=e[n+3],o[2*n+4]=e[n+4],o[2*n+5]=e[n+5];return super.setPositions(o),this}setColors(e){const t=e.length-3,o=new Float32Array(2*t);for(let n=0;n<t;n+=3)o[2*n]=e[n],o[2*n+1]=e[n+1],o[2*n+2]=e[n+2],o[2*n+3]=e[n+3],o[2*n+4]=e[n+4],o[2*n+5]=e[n+5];return super.setColors(o),this}setFromPoints(e){const t=e.length-1,o=new Float32Array(6*t);for(let n=0;n<t;n++)o[6*n]=e[n].x,o[6*n+1]=e[n].y,o[6*n+2]=e[n].z||0,o[6*n+3]=e[n+1].x,o[6*n+4]=e[n+1].y,o[6*n+5]=e[n+1].z||0;return super.setPositions(o),this}fromLine(e){const t=e.geometry;return this.setPositions(t.attributes.position.array),this}}class Bn extends Ln{constructor(e=new Lt,t=new ot({color:Math.random()*16777215})){super(e,t),this.isLine2=!0,this.type="Line2"}}const Ce=[1,8,19],ve=192;function Pn(){const s=Ce[Ce.length-1]*ve+1,e=new Array(s);return(t,o)=>{const n=o*ve,r=Math.floor(t*ve)-n,a=[Ye(t-o)];for(let i=r+1;i<t*ve;i++){const l=(i%s+s)%s;e[l]?.index!==i&&(e[l]={index:i,frame:Ye(i/ve)}),a.push(e[l].frame)}return a.push(Ye(t)),a}}function vt(s){const[e,t]=Pt.elements[s].epoch;return e*(1+t)}function Dn(s,e){if(e){const o=10.85/(vt("earth")+(s==="sun"?0:vt(s)));return n=>o}const t=11/Math.asinh(96);return({x:o,y:n,z:r})=>{const a=Math.hypot(o,n,r);return a?t*Math.asinh(3*a)/a:1}}const gt={sun:15643482,mercury:13154202,venus:16767895,mars:16226677,jupiter:15777430,saturn:15782814,uranus:8708570,neptune:8433151},yt=ve*Ce[Ce.length-1]+2;function Fn(s,e){return s==="sun"?1-Math.pow(.32,1/e):s==="mercury"||s==="venus"||s==="mars"?.32/Math.sqrt(e/4+.5):.66}function jn(){const s=new bt,e=Pn(),o=Object.keys(gt).map(a=>{const i=new Lt;i.setPositions(new Float32Array(yt*3)),i.setColors(new Float32Array(yt*3));const l=new ot({vertexColors:!0,transparent:!0,depthWrite:!1}),f=new Bn(i,l);f.frustumCulled=!1,s.add(f);const u=i.getAttribute("instanceStart"),d=i.getAttribute("instanceEnd"),p=i.getAttribute("instanceColorStart"),y=i.getAttribute("instanceColorEnd");return{id:a,path:f,geometry:i,material:l,start:u,end:d,from:p,to:y}});function n(a,i,l,f){const u=e(a,i),d=u.length-1,p=Dn(l,f);for(const{id:y,path:v,geometry:w,material:g,start:b,end:A,from:z,to:M}of o){const j=y===l;if(v.visible=!f||j,!!v.visible){v.renderOrder=j?1:0,g.color.setHex(j?16765067:gt[y]),g.linewidth=j?1.65:.91,g.opacity=j?.96:Fn(y,i);for(let U=0;U<=d;U++){const Z=u[U][y],te=p(Z),I=.19+.81*U/d,ne=Z.x*te,se=Z.y*te,$=Z.z*te;U<d&&(b.setXYZ(U,ne,se,$),z.setXYZ(U,I,I,I)),U>0&&(A.setXYZ(U-1,ne,se,$),M.setXYZ(U-1,I,I,I))}w.instanceCount=d,b.needsUpdate=!0,z.needsUpdate=!0}}return p}function r(){for(const{geometry:a,material:i}of o)a.dispose(),i.dispose()}return{group:s,update:n,dispose:r}}const xt=["sun",...ge],Ie={sun:.84,mercury:.153,venus:.232,earth:.26,mars:.201,jupiter:.474,saturn:.362,uranus:.29,neptune:.282},Ke=[1.83,2.9,4,5.21,6.7,8.19,9.62,11],Tn=7986893,On=15711863;function Wn(s,e){const{view:t,selected:o}=e,n=Math.hypot(s.x,s.y,s.z);if(n===0)return 1;if(t==="sight")return 10/Math.max(1,Ae[o]);let r=1;for(;r<ge.length-1&&n>Ae[ge[r]];)r++;const a=Ae[ge[r-1]],i=Ae[ge[r]];return(Ke[r-1]+Math.log(n/a)/Math.log(i/a)*(Ke[r]-Ke[r-1]))/n}function wt(s,e,t){return s.set(e.x,e.y,e.z).multiplyScalar(Wn(e,t))}function In(s,e,t,o){const n=[],r=a=>a.id===o?0:a.id==="earth"?1:a.id==="sun"?2:3;s.sort((a,i)=>r(a)-r(i));for(const a of s){const{x:i,y:l,r:f}=a;if(i<0||i>e||l<0||l>t)continue;const u=(a.id==="saturn"?2.02:1)*f+17,d=i<e/2?-1:1,p=l<t/2?-1:1,y=[[0,p*u],[d*(u+10),0],[0,-p*u],[-d*(u+10),0]];for(const v of[p,-p])for(const w of[d,-d])y.push([w*(f+23),v*u]);for(const[v,w]of y){const g=i+v,b=l+w;if(!(g<24||g>e-24||b<13||b>t-13)&&!n.some(A=>Math.abs(A.tx-g)<47&&Math.abs(A.ty-b)<24)&&!s.some(A=>A!==a&&Math.abs(A.x-g)<A.r*(A.id==="saturn"?2.2:1)+20&&Math.abs(A.y-b)<A.r+12)){Object.assign(a,{tx:g,ty:b,label:!0}),n.push(a);break}}}return s}function Gn(s,e,t,o){const n=new Xt({canvas:s,alpha:!0,antialias:!0});n.setPixelRatio(Math.min(devicePixelRatio,2));const r=new un,a=new fn(-13,13,13,-13,.15,180);a.up.set(0,0,1);const i=new Zt(a,s);i.enablePan=!1,i.minZoom=.58,i.maxZoom=5.5,i.minPolarAngle=1e-5,i.maxPolarAngle=Math.PI*.48;const l=new pn(16773855,2.2,0,0),f=new hn(9687039,.55);f.position.set(2,1,3),r.add(l,new mn(16777215,.55),f);const u=new Map,d=new Map;for(const x of xt){const C=kn(x,Ie[x]);if(r.add(C),u.set(x,C),x==="sun")continue;const T=new lt(new ct,new dt({transparent:!0,depthWrite:!1}));r.add(T),d.set(x,T)}const p=new lt(new ct,new dt({vertexColors:!0,transparent:!0,opacity:.92,blending:Mt,depthWrite:!1})),y=64,v=new ke(new Float32Array(3*y),3),w=new ke(new Float32Array(3*y),3);for(let x=0;x<y;x++){const C=(1-x/y)**2;w.setXYZ(x,C,C*.58,C*.23)}p.geometry.setAttribute("position",v),p.geometry.setAttribute("color",w),p.frustumCulled=!1,r.add(p);let g,b=e,A=0,z=1,M=1,j=!1,U=e.view!=="all",Z=[],te=!0;const I=new K,ne=new K;function se(x){const C=Ft(x,b.time,256),T=d.get(x).geometry;T.hasAttribute("position")||T.setAttribute("position",new ke(new Float32Array(C.length*3),3));const O=T.getAttribute("position");let D=0,H=1/0;for(let _=0;_<C.length;_++)if(wt(I,C[_],b),O.setXYZ(_,I.x,I.y,I.z),x===b.selected){const L=u.get(x).position.distanceToSquared(I);L<H&&(D=_,H=L)}if(O.needsUpdate=!0,x===b.selected){const _=u.get(x).position;v.setXYZ(0,_.x,_.y,_.z);for(let L=1;L<y;L++){const X=(D+256-L)%256;ne.fromBufferAttribute(O,X),v.setXYZ(L,ne.x,ne.y,ne.z)}v.needsUpdate=!0}}function $(){const{time:x,selected:C,system:T,span:O,solo:D}=b,H=C==="earth"?"sun":C;g||(g=jn(),r.add(g.group)),g.group.visible=!0;const _=g.update(x,O,H,D);for(const L of d.values())L.visible=!1;for(const[L,X]of u){if(X.visible=!D||L==="earth"||L===H,!X.visible&&L!=="sun")continue;const oe=Dt(L,T);X.position.set(oe.x,oe.y,oe.z).multiplyScalar(_(oe))}}function he(){const{time:x,selected:C,view:T,system:O}=b;g&&(g.group.visible=!1),u.get("sun").position.set(0,0,0);for(const D of xt){const H=u.get(D);if(H.visible=T!=="sight"||D==="sun"||D===C||D==="earth",D!=="sun"){const _=d.get(D);if(_.visible=H.visible,!_.visible)continue;const L=D===C;_.material.color.setHex(L?On:D==="earth"?Tn:10140881),_.material.opacity=L?.94:D==="earth"?.68:.43,_.frustumCulled=!1,wt(H.position,O[D],b),se(D)}}}function Be(){p.visible=b.view!=="geo",b.view==="geo"?$():he(),l.position.copy(u.get("sun").position),A&&cancelAnimationFrame(A),S()}function xe(){te&&!A&&(A=requestAnimationFrame(S))}function S(){if(A=0,!te||!z||!M)return;const x=z/M,C=a.position.z/a.position.length(),T=b.view==="geo"?11.85:12.38,O=Math.max(T/x,(T-.98)*C+.98);a.top=O,a.bottom=-O,a.left=-O*x,a.right=O*x,a.updateProjectionMatrix(),a.updateMatrixWorld();const D=M*a.zoom/(2*O),H=Math.max(1,Math.min(1.51,670/z));Z=[];for(const[_,L]of u){if(!L.visible)continue;let X=H;if(b.view==="geo")X*=_==="earth"?2.65:_==="sun"?.46:b.solo?1.17:.86;else if(b.view==="sight"){const it=10/Math.max(1,Ae[b.selected]);_==="sun"&&(X=Math.min(X,it*.46/Ie.sun)),_==="earth"&&(X=Math.min(X,it*.24/Ie.earth))}L.scale.setScalar(X),I.copy(L.position).project(a);const oe=(I.x+1)*z/2,Pe=(1-I.y)*M/2,Bt=Ie[_]*X*D;(b.view==="sight"||oe>=0&&oe<=z&&Pe>=0&&Pe<=M)&&Z.push({id:_,x:oe,y:Pe,r:Bt,tx:oe,ty:Pe,label:!1})}n.render(r,a),t(b.labels?In(Z,z,M,b.selected):Z)}function c(x=!1){U=x,j=!1;const C=x?0:.798,T=x?1:kt.clamp(.93*M/z,.34,.82),O=48*Math.sqrt(1-T*T);a.up.set(0,0,1),a.position.set(O*Math.sin(C),-O*Math.cos(C),48*T),a.zoom=1,i.target.set(0,0,0),x&&a.position.set(-.001,0,48),a.lookAt(i.target),i.update(),xe()}function m(){z=s.clientWidth,M=s.clientHeight,!(!z||!M)&&(n.setSize(z,M,!1),j?xe():c(U))}let Y=null;function de(x){Y=x.isPrimary?new zt(x.clientX,x.clientY):null}function we(x){const C=s.getBoundingClientRect(),T=x.clientX-C.left,O=x.clientY-C.top;if(!Y||Math.hypot(x.clientX-Y.x,x.clientY-Y.y)>5)return;Y=null;const H=Z.filter(_=>_.id!=="sun"||b.view==="geo").map(_=>({p:_,d:Math.hypot(_.x-T,_.y-O)})).sort((_,L)=>_.d-L.d).find(_=>_.d<Math.max(_.p.r+6,14));H&&o(H.p.id==="sun"?"earth":H.p.id)}i.addEventListener("start",()=>{j=!0}),i.addEventListener("change",xe),s.addEventListener("pointerdown",de),s.addEventListener("pointerup",we);const be=new ResizeObserver(m);return be.observe(s),m(),Be(),{seek(x){b=x,Be()},pose:c,dispose(){te=!1,cancelAnimationFrame(A),be.disconnect(),s.removeEventListener("pointerdown",de),s.removeEventListener("pointerup",we),i.dispose(),u.forEach(En),g?.dispose();for(const x of[...d.values(),p])x.geometry.dispose(),x.material.dispose();n.dispose()}}}let Ge;function Rn(){if(Ge)return Ge;const s=document.createElement("canvas"),e=1920,t=1120;s.width=e,s.height=t;const o=s.getContext("2d");let n=1995;const r=()=>(n=n*16807%2147483647)/2147483647,a=Float32Array.from({length:65536},r);function i(d,p){const y=Math.floor(d),v=Math.floor(p),w=d-y,g=p-v,b=w*w*(3-2*w),A=g*g*(3-2*g),z=(M,j)=>a[(M&255)+256*(j&255)];return(1-A)*((1-b)*z(y,v)+b*z(y+1,v))+A*((1-b)*z(y,v+1)+b*z(y+1,v+1))}const l=document.createElement("canvas");l.width=e/3,l.height=Math.ceil(t/3);const f=l.getContext("2d"),u=f.createImageData(l.width,l.height);for(let d=0;d<l.height;d++)for(let p=0;p<l.width;p++){const y=(d*l.width+p)*4;let v=0;for(let M=0;M<6;M++){const j=.013*2**M;v+=(i(j*p,j*d)-.5)*.6**M}const w=(d+p*.49-307+v*44)/61,g=Math.exp(-w*w)*(.51+v)*.69,b=Math.exp(-((w+.53)**2)*5)*Math.max(0,.31-v),A=Math.max(0,g-b*.4),z=Math.max(0,Math.min(1,(p-170)/230));u.data[y]=8+A*(18+z*27),u.data[y+1]=15+A*(41-z*8),u.data[y+2]=23+A*(60-z*34),u.data[y+3]=255}f.putImageData(u,0,0),o.drawImage(l,0,0,e,t);for(let d=0;d<5800;d++){const p=r()*e,y=d<3250?r()*t:910-.49*p+455*(r()+r()-1),v=.32+r()**6*1.15,w=r()<.13?"255,215,167":r()<.53?"175,218,244":"224,235,230";if(o.fillStyle="rgba("+w+","+(.13+.72*r()**2)+")",o.beginPath(),o.arc(p,y,v,0,2*Math.PI),o.fill(),v<1.31)continue;const g=o.createRadialGradient(p,y,0,p,y,v*5);g.addColorStop(0,"rgba("+w+",.29)"),g.addColorStop(1,"rgba("+w+",0)"),o.fillStyle=g,o.fillRect(p-9,y-9,18,18)}return Ge="url("+s.toDataURL("image/webp",.92)+")",Ge}const Vn={class:"solar-view","aria-label":"现代太阳系与地心天体盘对照"},Hn={class:"solar-toolbar"},Nn={class:"segment","aria-label":"轨道显示方式"},Yn=["aria-pressed"],Xn=["aria-pressed"],Zn=["aria-pressed"],$n={class:"view-options"},Jn=["aria-pressed"],Kn=["aria-pressed"],Qn=["data-state"],qn=["aria-label"],es={key:0,class:"star-tags"},ts={key:0,class:"earth-sight",width:"100%",height:"100%","aria-hidden":"true"},ns=["x1","y1","x2","y2"],ss=["transform"],os=["data-star","aria-pressed","onClick"],is={key:1,class:"notice",role:"status"},as={key:0,class:"trace-tools"},rs={class:"trace-options"},ls={class:"segment","aria-label":"地心轨迹回溯时长"},cs=["data-span","aria-pressed","onClick"],ds=["aria-pressed"],us={key:1,class:"orbit-caption"},fs={key:0},ps={key:1},hs={class:"solar-picker","aria-label":"八大行星"},ms=["data-planet","aria-pressed","onClick"],vs={class:"solar-panel","aria-label":"日心与地心黄经读数"},gs={class:"solar-metrics"},ys={key:0},xs={"data-range":""},ws={key:1},bs={"data-helio":""},Ss={class:"geo-heading"},Ms=["aria-label"],_s=["d","transform","stroke"],As=["r"],zs=["transform"],ks=["transform"],Es={class:"geo-read"},Cs={"data-geo":""},Us={class:"historic"},Ls={"data-mechanical":""},Bs={class:"solar-story"},Ps={class:"solar-foot"},Ts=jt({__name:"SolarCompare",props:{time:{},chosen:{},view:{}},emits:["select","seek","mechanism","project"],setup(s,{emit:e}){const t=s,o=e,n=me(),r=me(t.view!=="all"),a=me(!1),i=me(8),l=N(()=>t.view==="geo"),f=N(()=>t.view==="sight"),u=me(!1),d=me("waiting"),p=Gt([]),y=N(()=>Yt(t.time)),v=N(()=>y.value[t.chosen]),w=N(()=>({system:y.value,time:t.time,selected:t.chosen,view:t.view,span:i.value,solo:a.value,labels:u.value})),g=N(()=>t.chosen==="earth"),b=N(()=>v.value.geocentric??Rt(v.value.longitude+.5)),A=N(()=>g.value?"太阳":_e[t.chosen]),z=N(()=>{const S=y.value.earth,c=v.value;return(g.value?S.radius:Math.hypot(c.x-S.x,c.y-S.y,c.z-S.z)).toFixed(3)}),M=N(()=>{if(!f.value)return null;const S=p.value.find(x=>x.id==="earth"),c=p.value.find(x=>x.id===(g.value?"sun":t.chosen));if(!S||!c)return null;const m=c.x-S.x,Y=c.y-S.y,de=Math.hypot(m,Y);if(de<S.r+c.r+13)return null;const we=m/de,be=Y/de;return{x1:S.x+we*(S.r+2),y1:S.y+be*(S.r+2),x2:c.x-we*(c.r+8),y2:c.y-be*(c.r+8),angle:Math.atan2(Y,m)*180/Math.PI}}),j=N(()=>t.chosen==="earth"?"sun":t.chosen==="uranus"||t.chosen==="neptune"?null:t.chosen),U=N(()=>j.value?Vt(j.value,t.time):null),Z=N(()=>{const S=Ht[t.chosen];return S<1.1?(S*365.25).toFixed(1)+" 天":S.toFixed(2)+" 年"}),te=N(()=>{if(g.value&&l.value)return"地球固定在图心。金色曲线描出太阳相对地球的运动轨迹。";if(g.value)return"地球是观测点。地球到太阳的方向，与太阳到地球的方向相差 180°。";const S=_e[t.chosen];return v.value.retrograde?(t.chosen==="mercury"||t.chosen==="venus"?S+"在内侧超越地球":"地球从内侧超越"+S)+"时，视线方向暂时倒退。行星仍在向前公转。":S+"沿轨道向前运行，从地球看，它的黄经也在增加。"}),I=["#c1b19d","#edc578","#62b7ed","#ec8a5d","#efbc91","#e3ce98","#76dddb","#608eed"],ne=Array.from({length:120},(S,c)=>({degree:c*3,y:c%10===0?17:c%5===0?13:10}));let se;function $(S=!1){r.value=S,se?.pose(S)}function he(S){S===t.view?$(S!=="all"):o("project",S)}function Be(){t.chosen!=="earth"&&(o("seek",Nt(t.chosen,t.time)),he(l.value?"geo":"sight"))}function xe(){j.value&&o("mechanism",j.value)}return Tt(w,(S,c)=>{S.view!==c.view&&$(S.view!=="all"),se?.seek(S)}),Ot(()=>{try{n.value.closest(".solar-view").style.backgroundImage=Rn(),se=Gn(n.value,w.value,S=>p.value=S,S=>o("select",S)),d.value="ready"}catch(S){d.value="failed",console.warn("太阳系三维模型不可用",S)}}),Wt(()=>se?.dispose()),(S,c)=>(k(),E(re,null,[h("section",Vn,[h("div",Hn,[h("div",Nn,[h("button",{"data-solar":"all","aria-pressed":s.view==="all",onClick:c[0]||(c[0]=m=>he("all"))},"日心全览",8,Yn),h("button",{"data-solar":"geo","aria-pressed":l.value,onClick:c[1]||(c[1]=m=>he("geo"))},"地心轨迹",8,Xn),h("button",{"data-solar":"sight","aria-pressed":f.value,onClick:c[2]||(c[2]=m=>he("sight"))},"地球视线",8,Zn)]),h("div",$n,[h("button",{"data-solar":"labels",class:"flat","aria-pressed":u.value,onClick:c[3]||(c[3]=m=>u.value=!u.value)},[De(Fe,{name:"eye"}),c[10]||(c[10]=J("标注",-1))],8,Jn),h("button",{"data-solar":"top",class:"flat","aria-pressed":r.value,onClick:c[4]||(c[4]=m=>$(!r.value))},[De(Fe,{name:"front"}),c[11]||(c[11]=J("俯视",-1))],8,Kn),h("button",{"data-solar":"reset",class:"flat",title:"重置视角","aria-label":"重置视角",onClick:c[5]||(c[5]=m=>$(l.value))},[De(Fe,{name:"fit"})])])]),h("div",{class:"solar-scene","data-state":d.value},[h("canvas",{ref_key:"canvas",ref:n,"aria-label":(l.value?"以地球为中心的运动轨迹":"日心轨道模型")+"，拖动旋转，滚轮或双指缩放，点选行星",onPointermove:c[6]||(c[6]=m=>m.buttons&&(r.value=!1)),onWebglcontextlost:c[7]||(c[7]=It(m=>d.value="failed",["prevent"])),onWebglcontextrestored:c[8]||(c[8]=m=>{d.value="ready",$(l.value)})},null,40,qn),d.value==="ready"?(k(),E("div",es,[M.value?(k(),E("svg",ts,[h("line",{x1:M.value.x1,y1:M.value.y1,x2:M.value.x2,y2:M.value.y2,stroke:"#90e7d6","stroke-width":"1.75","stroke-dasharray":"5 4"},null,8,ns),h("path",{transform:"translate("+M.value.x2+" "+M.value.y2+") rotate("+M.value.angle+")",d:"M6 0 -4 -4 -2 0 -4 4Z",fill:"#a4ffea"},null,8,ss)])):ie("",!0),(k(!0),E(re,null,Se(p.value,m=>(k(),E(re,{key:m.id},[l.value&&m.id==="earth"?(k(),E("div",{key:0,class:"earth-halo",style:Me({left:m.x+"px",top:m.y+"px",width:2*m.r+"px"})},null,4)):ie("",!0),m.id===s.chosen?(k(),E("i",{key:1,style:Me({left:m.x+"px",top:m.y+"px",width:2*m.r+13+"px"})},null,4)):ie("",!0),m.label&&u.value?(k(),E(re,{key:2},[m.id==="sun"?(k(),E("span",{key:0,style:Me({left:m.tx+"px",top:m.ty+"px"})},"太阳",4)):(k(),E("button",{key:1,"data-star":m.id,"aria-pressed":m.id===s.chosen,style:Me({left:m.tx+"px",top:m.ty+"px"}),onClick:Y=>o("select",m.id)},F(ae(_e)[m.id]),13,os))],64)):ie("",!0)],64))),128))])):(k(),E("p",is,F(d.value==="waiting"?"正在绘制天体轨迹…":"此设备无法绘制三维轨道，仍可选星、拖动年轴查看读数。"),1))],8,Qn),l.value?(k(),E("div",as,[h("div",rs,[c[13]||(c[13]=h("span",null,"回溯",-1)),h("div",ls,[(k(!0),E(re,null,Se(ae(Ce),m=>(k(),E("button",{key:m,"data-span":m,"aria-pressed":i.value===m,onClick:Y=>i.value=m},F(m)+" 年",9,cs))),128))]),h("button",{class:"trace-solo","data-solar":"solo","aria-pressed":a.value,onClick:c[9]||(c[9]=m=>{a.value=!a.value,$(!0)})},[De(Fe,{name:"closeup"}),c[12]||(c[12]=J("只看所选",-1))],8,ds)]),h("span",null,F(a.value?"距离等比":"距离压缩")+" · 星体放大",1)])):(k(),E("div",us,[f.value?(k(),E("span",fs,[c[14]||(c[14]=h("i",null,null,-1)),J("地球 → "+F(A.value)+" "+F(z.value)+" AU ",1),c[15]||(c[15]=h("b",null,"·",-1)),c[16]||(c[16]=J(" 轨道等比，星体放大",-1))])):(k(),E("span",ps,[...c[17]||(c[17]=[J("日心视角 ",-1),h("b",null,"·",-1),J(" 轨道间距压缩，星体放大",-1)])])),c[18]||(c[18]=h("span",null,"拖动旋转 · 滚轮或双指缩放",-1))])),h("div",hs,[(k(!0),E(re,null,Se(ae(ge),(m,Y)=>(k(),E("button",{key:m,"data-planet":m,"aria-pressed":m===s.chosen,onClick:de=>o("select",m)},[h("i",{style:Me({"--tint":I[Y]})},null,4),J(F(ae(_e)[m]),1)],8,ms))),128))])]),h("aside",vs,[h("h2",null,[J(F(ae(_e)[s.chosen]),1),g.value?ie("",!0):(k(),E("button",{key:0,"data-solar":"retrograde",class:"text-link",onClick:Be},"定位逆行 ↗"))]),h("dl",gs,[l.value?(k(),E("div",ys,[h("dt",null,F(g.value?"日地距离":"距地球"),1),h("dd",xs,F(z.value)+" AU",1)])):(k(),E("div",ws,[c[19]||(c[19]=h("dt",null,"距太阳",-1)),h("dd",null,F(v.value.radius.toFixed(3))+" AU",1)])),h("div",null,[c[20]||(c[20]=h("dt",null,"绕日周期",-1)),h("dd",null,F(Z.value),1)]),h("div",null,[c[21]||(c[21]=h("dt",null,"日心黄经",-1)),h("dd",bs,F(ae(Xe)(v.value.longitude)),1)])]),h("div",Ss,[h("h3",null,"从地球看"+F(A.value),1)]),(k(),E("svg",{class:"geo-dial",viewBox:"0 0 210 210",role:"img","aria-label":"从地球看"+A.value+"的黄经对照，顶部为零度，逆时针读数"},[c[24]||(c[24]=at('<defs><radialGradient id="dialSurface"><stop stop-color="#223939"></stop><stop offset=".76" stop-color="#0e191c"></stop><stop offset=".99" stop-color="#253334"></stop></radialGradient><radialGradient id="globe" cx=".35" cy=".28" r=".72"><stop stop-color="#bbded7"></stop><stop offset=".55" stop-color="#46848b"></stop><stop offset="1" stop-color="#142931"></stop></radialGradient></defs><circle cx="105" cy="105" r="102" fill="url(#dialSurface)" stroke="#987746"></circle><circle cx="105" cy="105" r="99" fill="none" stroke="#887550" stroke-width=".6"></circle>',3)),(k(!0),E(re,null,Se(ae(ne),m=>(k(),E("path",{key:m.degree,d:"M105 7V"+m.y,transform:"rotate("+m.degree+" 105 105)",stroke:m.degree%30===0?"#e4c38a":"#84785e","stroke-width":".86"},null,8,_s))),128)),c[25]||(c[25]=at('<path d="M105 37V173M37 105H173" stroke="#78918b" opacity=".4" stroke-dasharray="2 4"></path><g text-anchor="middle" fill="#d3c4a7" font-family="Georgia,serif" font-size="13"><text x="105" y="31">0°</text><text x="30" y="109">90°</text><text x="105" y="188">180°</text><text x="177" y="109">270°</text></g>',2)),(k(),E(re,null,Se([41,56,83],m=>h("circle",{key:m,cx:"105",cy:"105",r:m,fill:"none",stroke:"#b79f7359"},null,8,As)),64)),U.value?(k(),E("g",{key:0,transform:"rotate("+-360*U.value.turns+" 105 105)",fill:"#f5c780"},[...c[22]||(c[22]=[h("path",{d:"M103 105 105 24 107 105Z"},null,-1),h("circle",{cx:"105",cy:"49",r:"4.8",stroke:"#654322"},null,-1)])],8,zs)):ie("",!0),h("g",{transform:"rotate("+-360*b.value+" 105 105)",fill:"#91e0ca"},[...c[23]||(c[23]=[h("path",{d:"M105 105V18",stroke:"#91e0ca","stroke-width":"1.65"},null,-1),h("path",{d:"M105 12 110 23 105 21 100 23Z"},null,-1),h("circle",{cx:"105",cy:"64",r:"4.5",stroke:"#13443e"},null,-1)])],8,ks),c[26]||(c[26]=h("circle",{cx:"105",cy:"105",r:"13",fill:"url(#globe)",stroke:"#90c7b9"},null,-1)),c[27]||(c[27]=h("path",{d:"M99 95l5 3 4-.9-.9 4.3-3.4 1.2 1 4-4.4-.2-4.5-6zm4 12 6-1 1.9 4-6.3 5z",fill:"#bac689",opacity:".77"},null,-1))],8,Ms)),h("dl",Es,[h("div",null,[h("dt",null,[c[28]||(c[28]=J("现代地心黄经",-1)),g.value?ie("",!0):(k(),E("em",{key:0,class:rt({retro:v.value.retrograde})},F(v.value.retrograde?"逆行":"顺行"),3))]),h("dd",Cs,F(ae(Xe)(b.value)),1)]),h("div",Us,[h("dt",null,[c[29]||(c[29]=J("机械盘面黄经",-1)),!g.value&&U.value?(k(),E("em",{key:0,class:rt({retro:U.value.rate<0})},F(U.value.rate<0?"逆行":"顺行"),3)):ie("",!0)]),h("dd",Ls,F(U.value?ae(Xe)(U.value.turns):"无对应星环"),1)])]),h("p",Bs,F(te.value),1),h("div",Ps,[h("span",null,F(U.value?"共用年轴，起点不同":"此星仅在现代模型中展示"),1),U.value?(k(),E("button",{key:0,class:"text-link",onClick:xe},"看机械盘 ↗")):ie("",!0)])])],64))}});export{Ts as default};

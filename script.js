let nearPlaneWidth;
let nearPlaneHeight;
let FOVhorizontal;
let FOVvertical;
let sWidth = 400;
let sHeight = 400;
let alltris = [];
let sortedScreenTris = [];
let distFarPlane;
let frustumPoints;
let frustumNormals;

let screentri1;
let screentri2;

function setup() {
  createCanvas(sWidth, sHeight);
  fill(255, 255, 255);
  let x = nearPlaneWidth/2;
  let y = nearPlaneHeight/2
  let farX = (distFarPlane*tan((Math.PI/180)*FOVhorizontal/2))+x;
  let farY = (distFarPlane*tan((Math.PI/180)*FOVvertical/2))+y;
  frustumPoints = [new Vec3(x, y, 0), new Vec3(x, -y, 0), new Vec3(-x, -y, 0), new Vec3(-x, y, 0), new Vec3(farX, farY, distFarPlane), new Vec3(farX, -farY, distFarPlane), new Vec3(-farX, -farY, distFarPlane), new Vec3(-farX, farY, distFarPlane)];//near[right[top, bottom], left[bottom, top]], far[right[top, bottom], left[bottom, top]]
  frustumNormals = [(frustumPoints[0].sub(frustumPoints[1])).cross(frustumPoints[1].sub(frustumPoints[4])), (frustumPoints[1].sub(frustumPoints[2])).cross(frustumPoints[2].sub(frustumPoints[5])), (frustumPoints[2].sub(frustumPoints[3])).cross(frustumPoints[3].sub(frustumPoints[6])), (frustumPoints[0].sub(frustumPoints[3])).cross(frustumPoints[3].sub(frustumPoints[4]))];
 
  let tri3 = new Tri([new Vec3(1.5, 0, -1), new Vec3(1.5, 2, -1), new Vec3(1.5, 2, 1)], new Vec3(0,0,0), 0,0);
  console.log(tri3.intersectPlaneQuadbetter([new Vec3(2, 1, -1), new Vec3(2, 1, 1), new Vec3(1, 2, 1), new Vec3(1, 2, -1)]));

  screentri1 = new ScreenTri(0, [new Vec2(-1, (2*sqrt(3))), new Vec2(1, (2*sqrt(3))), new Vec2(0, sqrt(3))], [0, 150, 0]);
  screentri2 = new ScreenTri(1, [new Vec2(-1, -(2*sqrt(3))), new Vec2(1, -(2*sqrt(3))), new Vec2(0, -sqrt(3))], [0, 0, 150]);
  screentri1.points = [screentri1.points[0].transformToScreen(), screentri1.points[1].transformToScreen(), screentri1.points[2].transformToScreen()];
  screentri2.points = [screentri2.points[0].transformToScreen(), screentri2.points[1].transformToScreen(), screentri2.points[2].transformToScreen()];
}


function draw() {
  background(255);
  screentri1.points[0].y -= 1;
  screentri1.points[1].y -= 1;
  screentri1.points[2].y -= 1;
  let upoints = screentri1.uncoveredSTPoints(screentri2.points);
  console.log("t3");
  fill(screentri1.col);
  triangle(screentri1.points[0].x, screentri1.points[0].y, screentri1.points[1].x, screentri1.points[1].y, screentri1.points[2].x, screentri1.points[2].y);
  if (upoints == false) {
    fill(screentri2.col);
    triangle(screentri2.points[0].x, screentri2.points[0].y, screentri2.points[1].x, screentri2.points[1].y, screentri2.points[2].x, screentri2.points[2].y);
  } else if (upoints != true) {
    fill(screentri2.col);
    for (let q = 0; q < upoints.length; q++) {
      console.log("tb");
      let tris = triangulatebetter(upoints[q]);
      for (let w = 0; w < tris.length; w++) {
        triangle(tris[w].points[0].x, tris[w].points[0].y, tris[w].points[1].x, tris[w].points[1].y, tris[w].points[2].x, tris[w].points[2].y);
      }
    }
  }
}

function cull(tri) {
  tri.backfacing = false;
  tri.outsideFrustum = false;
  if (tri.points[0].sub(tri.points[1]).cross(tri.points[1].sub(tri.points[2])).z >
    0
  ) {
    tri.backfacing = true;
    return true;
  } else {
    if ((!tri.intersectPlaneQuadbetter([frustumPoints[0], frustumPoints[1], frustumPoints[5], frustumPoints[4]])&&(Math.abs(tri.points[0].dot(frustumNormals[0]))>=Math.abs(frustumPoints[0].dot(frustumNormals[0]))))|| (!tri.intersectPlaneQuadbetter([frustumPoints[1], frustumPoints[2], frustumPoints[6], frustumPoints[5]])&&(Math.abs(tri.points[0].dot(frustumNormals[1]))>=Math.abs(frustumPoints[1].dot(frustumNormals[1]))))|| (!tri.intersectPlaneQuadbetter([frustumPoints[2], frustumPoints[3], frustumPoints[7], frustumPoints[6]])&&(Math.abs(tri.points[0].dot(frustumNormals[2]))>=Math.abs(frustumPoints[2].dot(frustumNormals[2]))))||(!tri.intersectPlaneQuadbetter([frustumPoints[3], frustumPoints[0], frustumPoints[4], frustumPoints[7]])&&(Math.abs(tri.points[0].dot(frustumNormals[3]))>=Math.abs(frustumPoints[3].dot(frustumNormals[3]))))||(tri.CoP.z>distFarPlane)||(tri.points[0].z<0&&tri.points[1].z<0&&tri.points[2].z<0)) {
      tri.outsideFrustum = true;
      return true;
    }
  }
}


function insertTri(tri) {
  let highest = alltris.length - 1;
  let lowest = 0;
  if (highest == -1) {
    alltris.push(tri);
  } else if (highest == 0) {
    alltris.splice(
      alltris[0].CoP.z + alltris[0].pos.z > tri.CoP.z + tri.pos.z,
      0,
      tri
    );
  } else {
    let sl = highest + 1;
    while (alltris.length == sl) {
      let i = floor((highest + lowest) / 2);
      if (highest == lowest + 1) {
        if (highest == alltris.length - 1) {
          alltris.splice(
            highest +
              (alltris[highest].CoP.z + alltris[highest].pos.z >
                tri.CoP.z + tri.pos.z),
            0,
            tri
          );
        } else if (lowest == 0) {
          alltris.splice(
            alltris[0].CoP.z + alltris[0].pos.z > tri.CoP.z + tri.pos.z,
            0,
            tri
          );
        } else {
          alltris.splice(highest, 0, tri);
        }
      } else if (alltris[i].CoP.z + alltris[i].pos.z > tri.CoP.z + tri.pos.z) {
        lowest = i;
      } else {
        highest = i;
      }
    }
  }
}


function insertScreenTri(st) {
  let index = 0;
  let linePoints;
  let slinePoints;
  let sline;
  let slineNorm;
  let tp0D;
  let op0D;
  let slineD;
  while (index < sortedScreenTris.length) {
    if (sortedScreenTris[index].intersectScreenTri(st)) {
      linePoints = alltris[sortedScreenTris[index].tri].intersectLine(alltris[st.tri].points, alltris[st.tri].pos);
      slinePoints = [new Vec2(linePoints[0].x/((linePoints[0].z*tan((Math.PI/180)*FOVhorizontal/2))+(nearPlaneWidth/2)), linePoints[0].y/((linePoints[0].z*tan((Math.PI/180)*FOVvertical/2))+(nearPlaneHeight/2))), new Vec2((linePoints[0].add(linePoints[1])).x/(((linePoints[0].add(linePoints[1])).z*tan((Math.PI/180)*FOVhorizontal/2))+(nearPlaneWidth/2)), (linePoints[0].add(linePoints[1])).y/(((linePoints[0].add(linePoints[1])).z*tan((Math.PI/180)*FOVvertical/2))+(nearPlaneHeight/2)))];
      if (slinePoints[0]!=slinePoints[1]) {
        sline = slinePoints[0].sub(slinePoints[1]);
        slineNorm = new Vec2(-sline.y, sline.x);
        slineD = slinePoints[0].dot(slineNorm);
        tp0D = st.points[0].dot(slineNorm)<slineD;
        op0D = sortedScreenTris[index].points[0].dot(slineNorm)<slineD;
        if (!((op0D == sortedScreenTris[index].points[1].dot(slineNorm)<slineD) && (op0D == sortedScreenTris[index].points[2].dot(slineNorm)<slineD))&&!((tp0D == st.points[1].dot(slineNorm)<slineD) && (tp0D == st.points[2].dot(slineNorm)<slineD))) {
          //tris intersect in 3d
        } else {
          //tris not intersect in 3d
        }
      }
     
      for (let q = 0; q<4; q++) {
        if (linePoints[1].dot(frustumNormals[q]) != 0) {
          let ipoint = linePoints[0].add(linePoints[1].mult_scalar((frustumPoints[q].dot(frustumNormals[q])-linePoints[0].dot(frustumNormals[q]))/linePoints[1].dot(frustumNormals[q])));
        }
        //frustumPoints
        //0154
        //1265
        //2376
        //3047
      }
      //check if line is irrelevant by seeing if it is outside frustum or if it doesnt intersect any of the tris
      //if it intersects only one tri, no tri splitting needed, just render one before the other according to side of the line with both tris
      //if it intersects both, split the tris
    }
  }
}


function triangulate(points) {
  let nots = [];
  for (let q = 0; q < points.length; q++) {
    nots.push(0);
  }
  let interedge;
  let edge;
  let x;
  let y;
  for (let q = 0; q < (nots.length-3); q++) {
    for (let w = 0; w < points.length; w++) {
      if (nots[w] != 1) {
        interedge = points[(w+points.length-1)%points.length].sub(points[(w+1)%points.length])
        for (let e = 0; e < (points.length-2); e++) {
          edge = points[(e+w+1)%points.length].sub(points[(e+w+2)%points.length]);
          if (segmentsIntersect([points[(w+points.length-1)%points.length], points[(w+1)%points.length]], [points[(e+w+1)%points.length], points[(e+w+2)%points.length]])) {
            nots[w] = 1;
            break;
          }
          if (e == (points.length-3)) {
            let halfway = points[(w+points.length-1)%points.length].add(points[(w+1)%points.length]).mult_scalar(0.5);
            //for (let r = )
          }
        }
      }
    }
  }
}


function triangulatebetter(points) {
  let p = polygonSignedArea(points)>0;
  let tris = [];
  let i = 0;
  let f = false;
  while (points.length > 3) {
    for (let w = 0; w<points.length; w++) {
      if ((polygonSignedArea([points[(w+i)%points.length], points[(w+i+1)%points.length], points[(w+points.length+i-1)%points.length]])>0)==p) {
        for (let e = 0; e<(points.length-3); e++) {
          if (!(((polygonSignedArea([points[(w+i)%points.length], points[(w+i+1)%points.length], points[(w+i+2+e)%points.length]])>0)!=p)||((polygonSignedArea([points[(w+i+1)%points.length], points[(w+points.length+i-1)%points.length], points[(w+i+2+e)%points.length]])>0)!=p)||((polygonSignedArea([points[(w+points.length+i-1)%points.length], points[(w+i)%points.length], points[(w+i+2+e)%points.length]])>0)!=p))) {
            break;
          }
          if (e==(points.length-4)) {
            f = true;
          }
        }
        if (f) {
          tris.push([points[(w+i)%points.length], points[(w+i+1)%points.length], points[(w+i+2+e)%points.length]]);
          points.splice(w, 1);
          i-=1;
        }
        i += 1
      }
    }
  }
  tris.push([points[0], points[1], points[2]]);
  return tris;
}


function polygonSignedArea(points) {
  let a = 0;
  for (let q = 0; q < points.length; q++) {
    a += (points[q].x*points[(q+1)%points.length].y)-(points[q].y*points[(q+1)%points.length].x)
  }
  return a;
}


function segmentsIntersect(s1, s2) {
  let l0x = s1[0].x<=s1[1].x;
  let l1x = s1[1].x<=s1[0].x;
  let l0y = s1[0].y<=s1[1].y;
  let l1y = s1[1].y<=s1[0].y;
  if (!(((((s1[0].x<=s2[0].x)!=(l0x))&&((s1[0].x<=s2[1].x)!=(l0x)))||(((s1[1].x<=s2[0].x)!=(l1x))&&((s1[1].x<=s2[1].x)!=(l1x))))||((((s1[0].y<=s2[0].y)!=(l0y))&&((s1[0].y<=s2[1].y)!=(l0y)))||(((s1[1].y<=s2[0].y)!=(l1y))&&((s1[1].y<=s2[1].y)!=(l1y)))))) {//1d intersection of projections onto x and y axes
    if (((s1[0].y-s1[1].y)/(s1[0].x-s1[1].x)) != ((s2[0].y-s2[1].y)/(s2[0].x-s2[1].x))) {//parallel check
      let n1 = new Vec2(s1[1].y-s1[0].y, s1[0].x-s1[1].x);
      let n2 = new Vec2(s2[1].y-s2[0].y, s2[0].x-s2[1].x);
      let d1 = n1.dot(s1[0]);
      let d2 = n2.dot(s2[0]);
      if (((s2[0].dot(n1)<=d1) != (s2[1].dot(n1)<=d1)) && ((s1[0].dot(n2)<=d2) != (s1[1].dot(n2)<=d2))) {
        return true;
      }
    }
  }
  return false;
}
function segmentsIPoint(p11,p12,p21,p22) {
  e1 = p11.sub(p12);
  e2 = p21.sub(p22);
  x = ((e1.x*((-e2.y*p21.x)+(e2.x*p21.y)))-(e2.x*((-e1.y*p11.x)+(e1.x*p11.y))))/((new Vec2(-e2.y, e2.x)).dot(e1));
  return new Vec2(x, (((-e1.y*p11.x)+(e1.x*p11.y))-(-e1.y*x))/e1.x);
}
function render() {
  let clipNearP;
  let tris
  for (let q = 0; q < alltris.length; q++) {
    if (!cull(alltris[q])) {
      clipNearP = [[], []];
      clipNearP[alltris[q].points[0].z<0].push(alltris[q].points[0]);
      clipNearP[alltris[q].points[1].z<0].push(alltris[q].points[1]);
      clipNearP[alltris[q].points[2].z<0].push(alltris[q].points[2]);
      if (clipNearP[1].length==0) {
       
      } else {
       
      }
    }
  }
}


class Tri {
  constructor(points, pos, rot, col) {
    this.points = points;
    this.pos = pos;
    this.rot = rot;
    this.col = col;
    this.backfacing = false;
    this.outsideFrustum = false;
    this.CoP = this.points[0]
      .add(this.points[1])
      .add(this.points[2])
      .mult_scalar(1 / 3);
    this.smallestZ = min(this.points[0].z, this.points[1].z, this.points[2].z);
    this.largestZ = max(this.points[0].z, this.points[1].z, this.points[2].z);
  }
  setCoP() {
    this.CoP = this.points[0]
      .add(this.points[1])
      .add(this.points[2])
      .mult_scalar(1 / 3);
  }
  setZBounds() {
    this.smallestZ = min(this.points[0].z, this.points[1].z, this.points[2].z);
    this.largestZ = max(this.points[0].z, this.points[1].z, this.points[2].z);
  }
  intersectLine(tripoints, tripos) {
    let otherWPoint = tripoints[0].add(tripos);
    let thisWCoP = this.CoP.add(this.pos);
    let thisNorm = this.points[0]
      .sub(this.points[1])
      .cross(this.points[1].sub(this.points[2]));
    let otherNorm = tripoints[0]
      .sub(tripoints[1])
      .cross(tripoints[1].sub(tripoints[2]));
    let iline = thisNorm.cross(otherNorm);
    iline.normalise();
    let shortLine = iline.cross(thisNorm);
    return [
      thisWCoP.add(
        shortLine.mult_scalar(
          (otherNorm.x * (otherWPoint.x - thisWCoP.x) +
            otherNorm.y * (otherWPoint.y - thisWCoP.y) +
            otherNorm.z * (otherWPoint.z - thisWCoP.z)) /
            (otherNorm.x * shortLine.x +
              otherNorm.y * shortLine.y +
              otherNorm.z * shortLine.z)
        )
      ),
      iline,
    ];
  }
  intersectPlaneQuad(points) {
    let thisNorm = this.points[0]
      .sub(this.points[1])
      .cross(this.points[1].sub(this.points[2]));
    let otherNorm = points[0]
      .sub(points[1])
      .cross(points[1].sub(points[2]));
    if (thisNorm == otherNorm) {
      return false;
    }
    let iline = this.intersectLine([points[0], points[1], points[2]], new Vec3(0, 0, 0));
    let ilinep2 = iline[0].add(iline[1]);
    let Intercept;
    let comps1 = [];
    let comps2 = [];
    let spP = 0;
    let opP = 0;
    //xy, xz, yz
    let grad;
    let grad2;
    if (iline[1].z==1) {
      if (thisNorm.y==0) {
        spP = 2;
      } else {
        spP = 1;
      }
      if (otherNorm.y==0) {
        opP = 2;
      } else {
        opP = 1;
      }
    } else {
      if (thisNorm.z == 0) {
        if ((thisNorm.y == 0) || (iline[1].y==1)) {
          spP = 2;
        } else {
          spP = 1;
        }
      }
      if (otherNorm.z == 0) {
        if ((otherNorm.y == 0) || (iline[1].y==1)) {
          opP = 2;
        } else {
          opP = 1;
        }
      }
    }
    switch (spP) {
      case 0:
        comps1.push([[this.points[0].x, this.points[1].x, this.points[2].x],iline[0].x,ilinep2.x]);
        comps2.push([[this.points[0].y, this.points[1].y, this.points[2].y],iline[0].y,ilinep2.y]);
        break;
      case 1:
        comps1.push([[this.points[0].x, this.points[1].x, this.points[2].x],iline[0].x,ilinep2.x]);
        comps2.push([[this.points[0].z, this.points[1].z, this.points[2].z],iline[0].z,ilinep2.z]);
        break;
      case 2:
        comps1.push([[this.points[0].y, this.points[1].y, this.points[2].y],iline[0].y,ilinep2.y]);
        comps2.push([[this.points[0].z, this.points[1].z, this.points[2].z],iline[0].z,ilinep2.z]);
        break;
    }
    switch (opP) {
      case 0:
        comps1.push([[points[0].x, points[1].x, points[2].x,points[3].x],iline[0].x,ilinep2.x]);
        comps2.push([[points[0].y, points[1].y, points[2].y,points[3].y],iline[0].y,ilinep2.y]);
        break;
      case 1:
        comps1.push([[points[0].x, points[1].x, points[2].x,points[3].x],iline[0].x,ilinep2.x]);
        comps2.push([[points[0].z, points[1].z, points[2].z,points[3].z],iline[0].z,ilinep2.z]);
        break;
      case 2:
        comps1.push([[points[0].y, points[1].y, points[2].y,points[3].y],iline[0].y,ilinep2.y]);
        comps2.push([[points[0].z, points[1].z, points[2].z,points[3].z],iline[0].z,ilinep2.z]);
        break;
    }
   
   
    let ipointsSets = [[],[]];
    for (let t = 0; t<2;t++) {
      for (let q = 0; q < (3+t); q++) {
        if ((ipointsSets[t].length != 2) && (!(ipointsSets[t].length==0&&q==(2+t)))) {
          let gd = (comps1[t][0][(q + 1)%3] - comps1[t][0][q]);
          grad =
            (comps2[t][0][(q+1)%3] - comps2[t][0][q]) /
            gd;
          let g2d = (comps1[t][2] - comps1[t][1]);
          grad2 =
            (comps2[t][2] - comps2[t][1]) / g2d;
          if (grad != grad2) {
            if (gd==0) {
              Intercept =
                comps2[t][1] - (grad2 * comps1[t][1]);
              let c2 = (grad2*comps1[t][0][q])+Intercept
              if ((c2>comps2[t][0][q])!=(c2>comps2[t][0][(q+1)%3])) {
                ipointsSets[t].push(new Vec2(comps1[t][0][q], c2));
              }
            } else if (g2d==0) {
              Intercept =
                comps2[t][0][q] - (grad * comps1[t][0][q]);
              let c2 = (grad*comps1[t][1])+Intercept
              if (
                (comps1[t][0][(q+1)%3] > comps1[t][1]) !=
                (comps1[t][0][q] > comps1[t][1])
              ) {
                ipointsSets[t].push(new Vec2(comps1[t][1], c2))
              }
            } else {
              let c1 =
                (comps2[t][1] -
                  comps2[t][0][q] +
                  grad * comps1[t][0][q] -
                  grad2 * comps1[t][1]) /
                (grad - grad2);
              if (
                (c1 > comps1[t][0][q]) != (c1 > comps1[t][0][(q+1)%3])
              ) {
                ipointsSets[t].push(new Vec2(c1, (grad*c1)+comps2[t][0][q]-(grad*comps1[t][0][c1])));
              }
            }
          }
        }
      }
    }
   
   
   
    if (ipointsSets[0].length == 2 && ipointsSets[1].length == 2) {
      if (spP == opP) {
        if (ipointsSets[0][0].x==ipointsSets[0][1].x) {
          if (((ipointsSets[0][0].y<ipointsSets[1][0].y)!=(ipointsSets[0][0].y<ipointsSets[1][1].y))||((ipointsSets[0][1].y<ipointsSets[1][0].y)!=(ipointsSets[0][1].y<ipointsSets[1][1].y))||((ipointsSets[1][0].y<ipointsSets[0][0].y)!=(ipointsSets[1][0].y<ipointsSets[0][1].y))) {
            return true;
          }
        } else {
          if (((ipointsSets[0][0].x<ipointsSets[1][0].x)!=(ipointsSets[0][0].x<ipointsSets[1][1].x))||((ipointsSets[0][1].x<ipointsSets[1][0].x)!=(ipointsSets[0][1].x<ipointsSets[1][1].x))||((ipointsSets[1][0].x<ipointsSets[0][0].x)!=(ipointsSets[1][0].x<ipointsSets[0][1].x))) {
            return true;
          }
        }
      } else {
        let ipoints3 = [];
        let oipoints3 = [];
        switch (spP) {
          case 0:
            if (ipointsSets[0][0].x==ipointsSets[0][1].x) {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].y-iline[0].y)/iline[1].y)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].y-iline[0].y)/iline[1].y)));
            } else {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].x-iline[0].x)/iline[1].x)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].x-iline[0].x)/iline[1].x)));
            }
            break;
          case 1:
            if (ipointsSets[0][0].x==ipointsSets[0][1].x) {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].y-iline[0].z)/iline[1].z)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].y-iline[0].z)/iline[1].z)));
            } else {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].x-iline[0].x)/iline[1].x)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].x-iline[0].x)/iline[1].x)));
            }
            break;
          case 2:
            if (ipointsSets[0][0].x==ipointsSets[0][1].x) {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].y-iline[0].z)/iline[1].z)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].y-iline[0].z)/iline[1].z)));
            } else {
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][0].x-iline[0].y)/iline[1].y)));
              ipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[0][1].x-iline[0].y)/iline[1].y)));
            }
            break;
        }
        switch (opP) {
            case 0:
              if (ipointsSets[1][0].x==ipointsSets[1][1].x) {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].y-iline[0].y)/iline[1].y)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].y-iline[0].y)/iline[1].y)));
              } else {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].x-iline[0].x)/iline[1].x)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].x-iline[0].x)/iline[1].x)));
              }
              break;
            case 1:
              if (ipointsSets[1][0].x==ipointsSets[1][1].x) {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].y-iline[0].z)/iline[1].z)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].y-iline[0].z)/iline[1].z)));
              } else {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].x-iline[0].x)/iline[1].x)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].x-iline[0].x)/iline[1].x)));
              }
              break;
            case 2:
              if (ipointsSets[1][0].x==ipointsSets[1][1].x) {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].y-iline[0].z)/iline[1].z)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].y-iline[0].z)/iline[1].z)));
              } else {
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][0].x-iline[0].y)/iline[1].y)));
                oipoints3.push(iline[0].add(iline[1].mult_scalar((ipointsSets[1][1].x-iline[0].y)/iline[1].y)));
              }
              break;
        }
        if (iline[1].x == 0) {
          if (iline[1].y == 0) {
            if (((ipoints3[0].y<oipoints3[0].z)!=(ipoints3[0].z<oipoints3[1].z))||((ipoints3[1].z<oipoints3[0].z)!=(ipoints3[1].z<oipoints3[1].z))||((oipoints3[0].z<ipoints3[0].z)!=(oipoints3[0].z<ipoints3[1].z))) {
              return true;
            }
          } else {
            if (((ipoints3[0].y<oipoints3[0].y)!=(ipoints3[0].y<oipoints3[1].y))||((ipoints3[1].y<oipoints3[0].y)!=(ipoints3[1].y<oipoints3[1].y))||((oipoints3[0].y<ipoints3[0].y)!=(oipoints3[0].y<ipoints3[1].y))) {
              return true;
            }
          }
        } else {
          if (((ipoints3[0].x<oipoints3[0].x)!=(ipoints3[0].x<oipoints3[1].x))||((ipoints3[1].x<oipoints3[0].x)!=(ipoints3[1].x<oipoints3[1].x))||((oipoints3[0].x<ipoints3[0].x)!=(oipoints3[0].x<ipoints3[1].x))) {
            return true;
          }
        }
      }
    }
    return false;
  } // no accounts for this.pos
  intersectPlaneQuadbetter(points) {
    let thisWpoints = [this.points[0].add(this.pos), this.points[1].add(this.pos), this.points[2].add(this.pos)];
    let thisNorm = this.points[0]
      .sub(this.points[1])
      .cross(this.points[1].sub(this.points[2]));
    let otherNorm = points[0]
      .sub(points[1])
      .cross(points[1].sub(points[2]));
    let iline = thisNorm.cross(otherNorm);
    let thisD = thisWpoints[0].dot(thisNorm);
    let otherD = points[0].dot(otherNorm);
    let p0D = thisWpoints[0].dot(otherNorm);
    let l;
    let i;
    let tIpoints = [];
    let oIpoints = [];
    if (!(((p0D<otherD) == (thisWpoints[1].dot(otherNorm)<otherD))&&((p0D<otherD) == (thisWpoints[2].dot(otherNorm)<otherD))) && thisNorm!=otherNorm) {
      for (let q = 0; q < 3; q++) {
        if ((thisWpoints[q].dot(otherNorm)<otherD) != (thisWpoints[(q+1)%3].dot(otherNorm)<otherD)) {
          l = thisWpoints[q].sub(thisWpoints[(q+1)%3]);
          tIpoints.push((thisWpoints[q].add(l.mult_scalar((otherD-thisWpoints[q].dot(otherNorm))/l.dot(otherNorm)))).dot(iline));
        }
      }
      for (let w = 0; w < 4; w++) {
        if ((points[w].dot(thisNorm)<thisD) != (points[(w+1)%4].dot(thisNorm)<thisD)) {
          l = points[w].sub(points[(w+1)%4]);
          oIpoints.push((points[w].add(l.mult_scalar((thisD-points[w].dot(thisNorm))/l.dot(thisNorm)))).dot(iline));
        }
      }
      let IO = [0, 0];
      l = (tIpoints.length+oIpoints.length-2)
      for (let e = 0; e < l; e++) {
        i=(Math.min(...tIpoints)<Math.min(...oIpoints))+0;
        IO[i]=(IO[i]+1)%2;
        if (IO[0]==1&&IO[1]==1) {
          return true;
        }
        if (i) {
          tIpoints.splice(tIpoints.indexOf(Math.min(...tIpoints)), 1);
        } else {
          oIpoints.splice(oIpoints.indexOf(Math.min(...oIpoints)), 1);
        }
      }
    }
    return false;
  }
}


class ScreenTri {
  constructor(q, points, col) {
    this.tri = q;
    this.points = points;
    this.col = col;
  }
  intersectScreenTri(points) {
    let grad;
    let Intercept;
    let pointsSets = [this.points, points];
    for (let e = 0; e < 2; e++) {
      for (let q = 0; q < 3; q++) {
        if ((pointsSets[e][(q+1)%3].x-pointsSets[e][q].x)==0) {
          for (let w = 0; w < 3; w++) {
            if ((pointsSets[(e+1)%2][w].x<pointsSets[e][q].x)==(pointsSets[e][(q+2)%3].x<pointsSets[e][q].x)) {
              break;
            }
            if (w==2) {
              return false;
            }
          }
        } else {
          grad = (pointsSets[e][(q+1)%3].y-pointsSets[e][q].y)/(pointsSets[e][(q+1)%3].x-pointsSets[e][q].x);
          Intercept = pointsSets[e][q].y-(pointsSets[e][q].x*grad);
          for (let w = 0; w < 3; w++) {
            if (((pointsSets[(e+1)%2][w].y-(grad*pointsSets[(e+1)%2][w].x))<Intercept)==((pointsSets[e][(q+2)%3].y-(grad*pointsSets[e][(q+2)%3].x))<Intercept)) {
              break;
            }
            if (w==2) {
              return false;
            }
          }
        }
      }
    }
    return true;
  }
  uncoveredSTPoints(points) {
    let tedges = [this.points[0].sub(this.points[1]), this.points[1].sub(this.points[2]), this.points[2].sub(this.points[0])];
    tedges = [new Vec2(-tedges[0].y, tedges[0].x), new Vec2(-tedges[1].y, tedges[1].x), new Vec2(-tedges[2].y, tedges[2].x)];
    tedges = [tedges[0], this.points[0].dot(tedges[0]), tedges[1], this.points[1].dot(tedges[1]), tedges[2], this.points[2].dot(tedges[2])];
    let oedges = [points[0].sub(points[1]), points[1].sub(points[2]), points[2].sub(points[0])];
    oedges = [new Vec2(-oedges[0].y, oedges[0].x), new Vec2(-oedges[1].y, oedges[1].x), new Vec2(-oedges[2].y, oedges[2].x)];
    oedges = [oedges[0], points[0].dot(oedges[0]), oedges[1], points[1].dot(oedges[1]), oedges[2], points[2].dot(oedges[2])];
    let upoints = [];
    let intersections;
    let i;
    let ipoint;
    intersections = [[], [], []];
    for (let q = 0; q < 3; q++) {
      if (segmentsIntersect([this.points[q], this.points[(q+1)%3]], [points[0], points[1]])) {
        intersections[0].push(q);
      }
      if (segmentsIntersect([this.points[q], this.points[(q+1)%3]], [points[1], points[2]])) {
        intersections[1].push(q);
      }
      if (segmentsIntersect([this.points[q], this.points[(q+1)%3]], [points[2], points[0]])) {
        intersections[2].push(q);
      }
    }
    let n0 = ((intersections[0].length==0)+(intersections[1].length==0)+(intersections[2].length==0));
    console.log(n0);
    if (n0 == 3) {
      if ((this.points[0].dot(oedges[0])<oedges[1]) == (points[2].dot(oedges[0])<oedges[1])&&(this.points[0].dot(oedges[2])<oedges[3]) == (points[0].dot(oedges[2])<oedges[3])&&(this.points[0].dot(oedges[4])<oedges[5]) == (points[1].dot(oedges[4])<oedges[5])) {
        if (segmentsIntersect([this.points[0], points[0]], [this.points[1], this.points[2]])) {
          intersections.push(1);
        } else {
          intersections.push(0);
        }
        if (segmentsIntersect([this.points[(intersections[3]+1)%3], points[1]], [this.points[(intersections[3]+1)%3], this.points[intersections[3]]])) {
          intersections.push(2);
        } else {
          intersections.push(1);
        }
        upoints.push([points[0], this.points[intersections[3]], this.points[(intersections[3]+intersections[4])%3], points[1]]);
        upoints.push([points[0], this.points[intersections[3]], this.points[(intersections[3]+(3-intersections[4]))%3], this.points[(intersections[3]+intersections[4])%3], points[1], points[2]]);
        return upoints;
      } else if ((points[0].dot(tedges[0])<tedges[1]) == (this.points[2].dot(tedges[0])<tedges[1])&&(points[0].dot(tedges[2])<tedges[3]) == (this.points[0].dot(tedges[2])<tedges[3])&&(points[0].dot(tedges[4])<tedges[5]) == (this.points[1].dot(tedges[4])<tedges[5])) {
        return true;
      } else {
        return false;
      }
    } else if (n0 == 2) {
      for (let q = 0; q < 3; q++) {
        if (intersections[q].length != 0) {
          i = q;
          break;
        }
      }
      intersections = [((this.points[intersections[i][0]].dot(oedges[0])<oedges[1]) == (points[2].dot(oedges[0])<oedges[1])&&(this.points[intersections[i][0]].dot(oedges[2])<oedges[3]) == (points[0].dot(oedges[2])<oedges[3])&&(this.points[intersections[i][0]].dot(oedges[4])<oedges[5]) == (points[1].dot(oedges[4])<oedges[5])), (intersections[i][1]==((intersections[i][0]+1)%3)), intersections[i][0], intersections[i][1]];
      intersections.push(segmentsIPoint(points[i], points[(i+1)%3], this.points[intersections[2]], this.points[(intersections[2]+1)%3]));
      intersections.push(segmentsIPoint(points[i], points[(i+1)%3], this.points[intersections[3]], this.points[(intersections[3]+1)%3]));
      if (intersections[0]==intersections[1]) {
        if ((intersections[4].sub(points[i])).len()>(intersections[5].sub(points[i])).len()) {
          if (intersections[0]) {
            upoints.push([points[(i+2)%3], points[i], intersections[5], this.points[(intersections[3]+1)%3], this.points[intersections[2]], intersections[4], points[(i+1)%3]]);
            return upoints;
          } else {
            upoints.push([points[(i+2)%3], points[i], intersections[5], this.points[intersections[3]], this.points[(intersections[2]+1)%3], intersections[4], points[(i+1)%3]]);
            return upoints;
          }
        } else {
          if (intersections[0]) {
            upoints.push([points[(i+2)%3], points[i], intersections[4], this.points[intersections[2]], this.points[(intersections[3]+1)%3], intersections[5], points[(i+1)%3]]);
            return upoints;
          } else {
            upoints.push([points[(i+2)%3], points[i], intersections[4], this.points[(intersections[2]+1)%3], this.points[intersections[3]], intersections[5], points[(i+1)%3]]);
            return upoints;
          }
        }
      } else {
        if ((intersections[4].sub(points[i])).len()>(intersections[5].sub(points[i])).len()) {
          if (intersections[0]) {
            upoints.push([points[(i+2)%3], points[i], intersections[5], this.points[intersections[2]], intersections[4], points[(i+1)%3]]);
            return upoints;
          } else {
            upoints.push([points[(i+2)%3], points[i], intersections[5], this.points[(intersections[2]+1)%3], intersections[4], points[(i+1)%3]]);
            return upoints;
          }
        } else {
          if (intersections[0]) {
            upoints.push([points[(i+2)%3], points[i], intersections[4], this.points[intersections[2]], intersections[5], points[(i+1)%3]]);
            return upoints;
          } else {
            upoints.push([points[(i+2)%3], points[i], intersections[4], this.points[(intersections[2]+1)%3], intersections[5], points[(i+1)%3]]);
            return upoints;
          }
        }
      }
    } else if (n0 == 1) {
      i = [[], []];
      for (let q = 0; q < 3; q++) {
        if (intersections[q].length == 0) {
          i[0] = q;
        } else {
          i[1].push(q);
        }
      }
      if ((points[(i[0]+2)%3].dot(tedges[0])<tedges[1]) == (this.points[2].dot(tedges[0])<tedges[1])&&(points[(i[0]+2)%3].dot(tedges[2])<tedges[3]) == (this.points[0].dot(tedges[2])<tedges[3])&&(points[(i[0]+2)%3].dot(tedges[4])<tedges[5]) == (this.points[1].dot(tedges[4])<tedges[5])) {
        console.log("t2");
        ipoint = segmentsIPoint(this.points[intersections[i[1][0]][0]], this.points[(intersections[i[1][0]][0]+1)%3], points[(i[0]+1)%3], points[(i[0]+2)%3]);
        if (intersections[i[1][0]][0]==intersections[i[1][1]][0]) {
          upoints.push([points[i[0]], points[(i[0]+1)%3], ipoint]);
        } else {
          if ((this.points[intersections[i[1][0]][0]].dot(oedges[0])<oedges[1]) == (points[2].dot(oedges[0])<oedges[1])&&(this.points[intersections[i[1][0]][0]].dot(oedges[2])<oedges[3]) == (points[0].dot(oedges[2])<oedges[3])&&(this.points[intersections[i[1][0]][0]].dot(oedges[4])<oedges[5]) == (points[1].dot(oedges[4])<oedges[5])) {
            if (this.points[(intersections[i[1][0]][0]+1)%3]==intersections[i[1][1]][0]) {
              upoints.push([points[i[0]], points[(i[0]+1)%3], ipoint, this.points[intersections[i[1][0]][0]], this.points[(intersections[i[1][0]][0]+1)%3]]);
            } else {
              upoints.push([points[i[0]], points[(i[0]+1)%3], ipoint, this.points[intersections[i[1][0]][0]]]);
            }
          } else {
            if (this.points[(intersections[i[1][1]][0]+1)%3]==intersections[1][0]) {
              upoints.push([points[i[0]], points[(i[0]+1)%3], ipoint, this.points[intersections[i[1][0]]][0], this.points[(intersections[i[1][0]][0]+1)%3]]);
            } else {
              upoints.push([points[i[0]], points[(i[0]+1)%3], ipoint, this.points[intersections[i[1][0]][0]]]);
            }
          }
        }
        upoints[0].push(segmentsIPoint(this.points[intersections[i[1][1]]][0], this.points[(intersections[i[1][1]][0]+1)%3], points[i[1][1]], points[(i[1][1]+1)%3]));
        return upoints;
      } else {
        console.log("t1");
        intersections.push([segmentsIPoint(points[i[1][0]], points[(i[1][0]+1)%3], this.points[intersections[i[1][0]][0]], this.points[(intersections[i[1][0]][0]+1)%3]), segmentsIPoint(points[i[1][0]], points[(i[1][0]+1)%3], this.points[intersections[i[1][0]][1]], this.points[(intersections[i[1][0]][1]+1)%3])]);
        intersections.push([segmentsIPoint(points[i[1][1]], points[(i[1][1]+1)%3], this.points[intersections[i[1][1]][0]], this.points[(intersections[i[1][1]][0]+1)%3]), segmentsIPoint(points[i[1][1]], points[(i[1][1]+1)%3], this.points[intersections[i[1][1]][1]], this.points[(intersections[i[1][1]][1]+1)%3])]);
        i.push([(intersections[3][0].sub(points[(i[0]+2)%3])).len()>(intersections[3][1].sub(points[(i[0]+2)%3])).len(), (intersections[4][0].sub(points[(i[0]+2)%3])).len()>(intersections[4][1].sub(points[(i[0]+2)%3])).len()]);
        upoints.push([points[(i[0]+2)%3], intersections[3][i[2][0]], intersections[4][i[2][1]]]);
        if (intersections[i[1][0]][1-i[2][0]]==intersections[i[1][1]][1-i[2][1]]) {
          upoints.push([points[i[1][0]], intersections[3][1-i[2][0]], intersections[4][1-i[2][1]], points[i[0]]]);
          return upoints;
        } else if (((intersections[i[1][0]][1-i[2][0]]+1)%3)==intersections[i[1][1]][1-i[2][1]]) {
          upoints.push([points[i[0]], points[i[1][0]], intersections[3][1-i[2][0]], this.points[intersections[i[1][1]][1-i[2][1]], intersections[4][1-i[2][1]]]]);
          return upoints;
        } else {
          upoints.push([points[i[0]], points[i[1][0]], intersections[3][1-i[2][0]], this.points[intersections[i[1][0]][1-i[2][0]], intersections[4][1-i[2][1]]]]);
          return upoints;
        }
      }
    } else {
      i = [];
      for (let q = 0; q < 3; q++) {
        if (intersections[q].length == 1) {
          i[0].push(q);
        } else {
          i[1].push(q);
        }
      }
      if (i[0].length == 0) {
        intersections.push([segmentsIPoint(points[0], points[1], this.points[intersections[0][0]], this.points[(intersections[0][0]+1)%3]), segmentsIPoint(points[0], points[1], this.points[intersections[0][1]], this.points[(intersections[0][1]+1)%3])]);
        intersections.push([segmentsIPoint(points[1], points[2], this.points[intersections[1][0]], this.points[(intersections[1][0]+1)%3]), segmentsIPoint(points[1], points[2], this.points[intersections[1][1]], this.points[(intersections[1][1]+1)%3])]);
        intersections.push([segmentsIPoint(points[2], points[0], this.points[intersections[2][0]], this.points[(intersections[2][0]+1)%3]), segmentsIPoint(points[2], points[0], this.points[intersections[2][1]], this.points[(intersections[2][1]+1)%3])]);
        i = [(intersections[3][0].sub(points[0])).len()>(intersections[3][1].sub(points[0])).len(), (intersections[4][0].sub(points[1])).len()>(intersections[4][1].sub(points[1])).len(), (intersections[5][0].sub(points[2])).len()>(intersections[5][1].sub(points[2])).len()];
        upoints.push([points[0], intersections[3][i[0]], intersections[5][1-i[2]]]);
        upoints.push([points[1], intersections[4][i[1]], intersections[3][1-i[0]]]);
        upoints.push([points[1], intersections[5][i[2]], intersections[4][1-i[1]]]);
        return upoints;
      } else {
        intersections.push([segmentsIPoint(points[i[1][0]], points[(i[1][0]+1)%3], this.points[intersections[i[1][0]][0]], this.points[(intersections[i[1][0]][0]+1)%3]), segmentsIPoint(points[i[1][0]], points[(i[1][0]+1)%3], this.points[intersections[i[1][0]][1]], this.points[(intersections[i[1][0]][1]+1)%3])]);
        i = (intersections[3][0].sub(points[i[1][0]])).len()>(intersections[3][1].sub(points[i[1][0]])).len();
        upoints.push([points[i[1][0]], intersections[3][i], segmentsIPoint(points[i[1][0]], points[(i[1][0]+2)%3], this.points[intersections[(i[0][0]+2)%3][0]], this.points[(intersections[(i[0][0]+2)%3][0]+1)%3])]);
        upoints.push([points[(i[1][0]+1)%3], intersections[3][1-i], segmentsIPoint(points[(i[1][0]+1)%3], points[(i[1][0]+2)%3], this.points[intersections[(i[0][0]+1)%3][0]], this.points[(intersections[(i[0][0]+1)%3][0]+1)%3])]);
        return upoints;
      }
    }
  }
}


class Vec2 {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  len() {
    return Math.sqrt(this.x ** 2 + this.y ** 2);
  }
  normalise() {
    if (!(this.x == 0 && this.y == 0)) {
      let len = this.len();
      this.x /= len;
      this.y /= len;
    }
  }
  mult_scalar(c) {
    return new Vec2(this.x * c, this.y * c);
  }
  add(vec) {
    return new Vec2(this.x + vec.x, this.y + vec.y);
  }
  sub(vec) {
    return new Vec2(this.x - vec.x, this.y - vec.y);
  }
  dot(vec) {
    return (this.x*vec.x)+(this.y*vec.y);
  }
  transformToScreen() {
    return new Vec2(((sWidth/10)*this.x)+(sWidth/2), ((sHeight/10)*this.y)+(sHeight/2));
  }
}


class Vec3 {
  constructor(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  len() {
    return Math.sqrt(this.x ** 2 + this.y ** 2 + this.z ** 2);
  }
  normalise() {
    if (!(this.x == 0 && this.y == 0 && this.z == 0)) {
      let len = this.len();
      this.x /= len;
      this.y /= len;
      this.z /= len;
    }
  }
  mult_scalar(c) {
    return new Vec3(this.x * c, this.y * c, this.z * c);
  }
  add(vec) {
    return new Vec3(this.x + vec.x, this.y + vec.y, this.z + vec.z);
  }
  sub(vec) {
    return new Vec3(this.x - vec.x, this.y - vec.y, this.z - vec.z);
  }
  cross(vec) {
    return new Vec3(
      this.y * vec.z - this.z * vec.y,
      this.z * vec.x - this.x * vec.z,
      this.x * vec.y - this.y * vec.x
    );
  }
  dot(vec) {
    return (this.x*vec.x)+(this.y*vec.y)+(this.z*vec.z);
  }
}


function get_angle(x, y) {
  let angle = Math.atan(Math.abs(y / x)) * (180 / PI);
  if (x < 0) {
    angle = 180 - angle;
  }
  if (y < 0) {
    angle = 360 - angle;
  }
  return angle;
}


class Quaternion {
  constructor(w, x, y, z) {
    this.w = w;
    this.x = x;
    this.y = y;
    this.z = z;
  }
  normalise() {
    if (this.w == 0 && this.x == 0 && this.y == 0 && this.z == 0) {
      this.w = 1;
    } else {
      let len = Math.sqrt(
        this.w ** 2 + this.x ** 2 + this.y ** 2 + this.z ** 2
      );
      this.w /= len;
      this.x /= len;
      this.y /= len;
      this.z /= len;
    }
  }
  mult(q) {
    return new Quaternion(
      this.w * q.w - this.x * q.x - this.y * q.y - this.z * q.z,
      this.w * q.x + this.x * q.w + this.y * q.z - this.z * q.y,
      this.w * q.y + this.y * q.w - this.x * q.z + this.z * q.x,
      this.w * q.z + this.z * q.w + this.x * q.y - this.y * q.x
    );
  }
}

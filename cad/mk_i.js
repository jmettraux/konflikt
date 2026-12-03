
//
// mk_i.js
//

// About 10 feet tall, which works out to roughly 47–48 mm for 28mm
  //
// | Part                      | Length | Landmarks                            |
// +---------------------------+--------+--------------------------------------|
// | Head                      | 1      | Crown to chin                        |
// | Neck                      | ~⅓–½   | Chin to the notch between the        |
// |                           |        | the collarbones                      |
// | Torso (chin to crotch)    | ~3     | Chin → nipples 1, nipples → navel 1, |
// |                           |        | navel → crotch 1                     |
// | Shoulder width            | ~2 (m) | Measured across the deltoids         |
// |                           | ~1.5–1.75 (w) |                               |
// | Upper arm                 | ~1.5   | Elbow sits at about waist or navel   |
// | (shoulder to elbow)       |        | level                                |
// | Forearm (elbow to wrist)  | ~1.25  | Wrist sits at crotch level           |
// | Hand                      | ~¾     | About the length of the face, chin   |
// |                           |        | to hairline                          |
// | Whole arm, hand included  | ~3.5   | Fingertips reach about mid-thigh     |
// | Thigh (hip joint to knee) | ~2     |                                      |
// | Lower leg (knee to sole)  | ~2     |                                      |
// | Whole leg                 | ~4     | Crotch is the figure's halfway point |
// | Foot (length)             | ~1.2   | Roughly the length of the forearm    |
// (unit is "head")
//
// Quick checks:
// - Crotch at the midpoint, 4 heads down.
// - Knees at about 6 heads.
// - Elbows at the waist, wrists at the crotch, fingertips at mid-thigh.
// - Arm span ≈ height.
//
// For 28mm miniatures: wargaming figures are usually "heroic scale," around
// 6–7 heads. They have oversized heads, hands and weapons so details read on
// the table, so a realistic 8-head figure will look spindly next to them. A
// 28mm human is roughly 28–32 mm to the eyes, which gives a head of about 4
// mm.
  //
// base: 32mm

import { Manifold, show, only, setMaterial } from 'manifold-3d/manifoldCAD';
const { cylinder, cube, sphere, hull, union } = Manifold;

// unit is mm

const inch = 25.4;
const segments = 36; // circularSegments

let d = new Proxy(
  {},
  { set(target, prop, value) {
      Reflect.set(target, prop, value);
      let m = (typeof prop === 'string') && prop.match(/(.+)Ratio$/);
      if (m) Object.defineProperty(target, m[1], {
        get() { return this.head * this[prop] || 1; },
        enumerable: true,
        configurable: true }); } });
  //
d.head = 48 / 8; // == 6mm
  //
d.headDiameterRatio = 0.7;
d.thighLengthRatio = 2.0;
  //
d.thighThickness = 1.4;
  //
d.hipAxisRadiusRatio = 0.25;
d.hipGuardThickness = 0.8;
d.femoralHeadRadiusRatio = 0.14;
d.kneeRadiusRatio = 0.25;
  //
d.rivetRadius = 0.35;

console.log('--- d ---');
for (let k in d) { console.log(`d.${k}: ${d[k].toFixed(2)}mm`); }
console.log('--- . ---');

//
// helpers

let color = function(rgb, x) {
  if ( ! rgb) return x;
  return setMaterial(x, { baseColorFactor: rgb, roughness: 0, metallic: 0 });
};

let silver = function(x) {
  return setMaterial(
    x,
    { name: 'silver',
      baseColorFactor: [ 0.97, 0.96, 0.91 ],
      metallic: 1.0,
      roughness: 0.25 }); };
let copper = function(x) {
  return setMaterial(
    x,
    { name: 'copper',
      baseColorFactor: [0.95, 0.64, 0.54],  // measured reflectance of copper
      metallic: 1.0,
      roughness: 0.3 }); };

Manifold.prototype.center =
  function() {
    let { min, max } = this.boundingBox();
    return this.translate([
      -(min[0] + max[0]) / 2,
      -(min[1] + max[1]) / 2,
      -(min[2] + max[2]) / 2, ]);
  };
Manifold.prototype.centerXy =
  function() {
    let { min, max } = this.boundingBox();
    return this.translate([
      -(min[0] + max[0]) / 2,
      -(min[1] + max[1]) / 2,
      0, ]);
  };

//
// thigh

let makeRivet = function(dir='up') {

  let rr = d.rivetRadius;

  let r = union([
    sphere(rr, segments).translate([ 0, 0, 1.5 * rr ]),
    cylinder(3 * rr, rr, rr, segments, true),
      ]).translate([ 0, 0, -1.5 * rr ]);

  if (dir === 'down') r = r.rotate([ 0, 180, 0 ]);

  return r;
};
let rivet = makeRivet();
let downRivet = makeRivet('down');

let thigh = function() {

  let hr = d.hipAxisRadius;
  let tl = d.thighLength;
  let sl = tl - hr;
  let tt = d.thighThickness;
  let gt = d.hipGuardThickness;
  let td = tl / 3;
  let ht = 0.9 * tt; // hipThickness
  let nt = 0.3; // notchThickness
  let kr = d.kneeRadius;

  let hipAxisNotch =
    cube([ 2.2 * hr, nt, nt ], true)
      .rotate([ 0, 0, -45 ])
      .translate([ 0, 0, 0.5 * ht - 0.5 * nt ]);
  let femoralHead =
    sphere(d.femoralHeadRadius, segments)
      .translate([ 0, 0, -0.5 * ht ]);
  let hipAxis =
    cylinder(ht, hr, hr, segments, true)
      .subtract(hipAxisNotch)
      .subtract(femoralHead);
  //a.push(color([ 1, 0, 0 ], hipAxisNotch));

  let box0 = cube([ sl / 2, td, tt ], true);
  let box1 = cube([ sl, tl / 4, tt ], true);
  let core = hull([ box0, box1 ]);

  let makePlate = function(wid, wi1, len) {
    let wi3 = wid / 3;
    let le5 = len / 5;
    let rp = len / 10; // rivet padding
    let pt = 0.3; // plate thickness
    let cyl = cylinder(pt, 0.1, 0.1, segments, true);
    let hu0 = hull([
      cyl.translate([       0,         0, 0 ]),
      cyl.translate([       0,       wid, 0 ]),
      cyl.translate([     le5,       wid, 0 ]),
      cyl.translate([ 2 * le5, wid - wi1, 0 ]),
      cyl.translate([ 2 * le5,       wi1, 0 ]),
      cyl.translate([     le5,         0, 0 ]),
    ]).add(hull([
      cyl.translate([ 2 * le5, wid - wi1, 0 ]),
      cyl.translate([ 2 * le5,       wi1, 0 ]),
      cyl.translate([ 3 * le5, wid - wi1, 0 ]),
      cyl.translate([ 3 * le5,       wi1, 0 ]),
    ])).add(union([
      rivet.translate([ rp,       rp, 0.1 ]),
      rivet.translate([ rp, wid - rp, 0.1 ]),
    ]))
      .translate([ -1.5 * le5, -0.5 * wid, 0 ]);
    let hu1 = hu0.rotate([ 0, 0, 180 ]);
    return union([
      hu0.translate([ -le5, 0, 0 ]),
      hu1.translate([  le5, 0, 0 ]),
    ]);
  };
  let plate = silver(makePlate(0.77 * td, 0.10 * td, 0.7 * sl));

  let guard = cube([ tl / 2, gt, tt ], true);

  let makeKnee = function() {
    let rr = 0.56 * kr;
    return cylinder(0.5 * ht, kr, kr, segments)
      .add(rivet.translate([  rr,   0, 0.5 ]))
      .add(rivet.translate([ -rr,   0, 0.5 ]))
      .add(rivet.translate([   0,  rr, 0.5 ]))
      .add(rivet.translate([   0, -rr, 0.5 ]))
      .trimByPlane([ 0, 0, 1 ], 0)
      .add(
        cube([ 2 * kr, 1.4 * kr, 0.5 * ht ], true)
          .translate([ -kr, 0, 0.25 * ht ])
          .rotate([ 0, 0, -10 ]));
  };
  let knee = makeKnee();
  knee = silver(knee);

  let a = [];

  a.push(core);
  a.push(silver(hipAxis.translate([ -sl / 2 - 0.8 * hr, 0, 0 ])));
  a.push(guard.translate([ - sl / 2, td / 2 - gt / 2, 0 ]));
  a.push(plate.translate([ -0.12 * sl, 0.15, 0.55 * tt ]));

  a.push(rivet.translate([ 0.37 * sl, 0, 0.5 * tt ]));
  a.push(downRivet.translate([ 0.37 * sl, 0, -0.5 * tt ]));
  a.push(downRivet.translate([ -0.37 * sl, 0, -0.5 * tt ]));

  a.push(knee.translate([ 0.5 * tl + 0.5 * kr, -0.14, 0 ]));

  return union(a);
};

//
// over.

export default thigh();


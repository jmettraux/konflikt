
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

import { Manifold, show, only } from 'manifold-3d/manifoldCAD';
const { cylinder, cube, sphere, hull, union } = Manifold;

// unit is mm

const inch = 25.4;

let d = new Proxy(
  {},
  {
    set(target, prop, value) {
      Reflect.set(target, prop, value);
      let m = (typeof prop === 'string') && prop.match(/(.+)Ratio$/);
      if (m) Object.defineProperty(target, m[1], {
        get() { return this.head * this[prop] || 1; },
        enumerable: true,
        configurable: true });
    }
  });
  //
d.head = 48 / 8; // == 6mm
  //
d.headDiameterRatio = 0.7;
d.thighLengthRatio = 2.0;
  //
d.thighThickness = 1.4;
//d.hip_radius = 1.5 * d.head;
//d.knee_radius = 1.5 * d.head;
//d.small_rivet_radius = 0.6;
//d.large_rivet_radius = 0.8;

console.log('--- d ---');
for (let k in d) { console.log(`d.${k}: ${d[k].toFixed(2)}mm`); }
console.log('--- . ---');

let thigh = function() {

  let a = [];

  let tl = d.thighLength;

  let box0 = cube([ tl / 2, tl / 3, d.thighThickness ], true);
  let box1 = cube([ tl, tl / 4, d.thighThickness ], true);

  //a.push(box0);
  //a.push(box1);
  a.push(hull([ box0, box1 ]));

  return union(a);
};

export default thigh();


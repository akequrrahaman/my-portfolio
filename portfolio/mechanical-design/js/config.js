// THIS IS THE ONLY FILE YOU NEED TO CHANGE.
// Change only the words between the quotes ' '
export default {

  // ===== 1. FIRST PAGE (3D and 2D) =====
  viewer: { 
    model: 'assets/models/parts/Part2.glb',   // your 3D file, example: 'assets/models/my-part.glb'
    drawings: {  // your 2D drawings
      Front: 'assets/drawings/front.png',
      Top: 'assets/drawings/top.png',
      Side: 'assets/drawings/side.png',
      Isometric: 'assets/drawings/isomatric.png'
    }
  },

  // ===== 2. PARTS PAGE =====
  // One block = one part. To add a part, copy a block from { to }, and paste it below.
  parts: [
    {
      name: 'Structural Support Frame',
      image: 'assets/images/parts/part1.png',
      description: 'A rectangular structural frame with raised mounting sections. It is designed to provide support, stability and a mounting platform for other mechanical components.',
      specs: { Material: ' Mild steel ,Stainless steel', Process: 'Welding, Machining' }
    },
    {
      name: 'Mechanical Shaft Coupling Assembly',
      image: 'assets/images/parts/part2.png',
      description: 'A mechanical coupling-like assembly consisting of a central body and connecting sections. It may be used to connect rotating shafts and transmit mechanical power between components.',
      specs: { Material: 'Medium carbon steel AISI 1045,Alloy steel ,Stainless steel ', Process: 'Turning,Milling' }
    },
    {
      name: 'Cylindrical Slotted Housing',
      image: 'assets/images/parts/part3.png',
      description: 'A cylindrical mechanical housing with a circular top opening and internal slots or ribs. The structure can accommodate, guide or support an internal mechanical component.',
      specs: { Material: '- Aluminium alloy (6061-T6) ,Stainless steel SS304 ,Mild steel', Process: 'CNC machining' }
    },
    {
      name: 'Circular Ventilation Cover',
      image: 'assets/images/parts/part4.png',
      description: 'A circular cover for ventilation systems, designed to provide airflow while preventing debris and insects from entering.',
      specs: { Material: 'Aluminium alloy (6061-T6) ,Stainless steel SS304 ,ABS plastic', Process: 'CNC machining' }
    },
    {
      name: 'Mechanical Mounting and Linkage Bracket',
      image: 'assets/images/parts/part5.png',
      description: 'An elongated mechanical bracket with multiple mounting holes and reinforced sections. It is designed to connect, support and position different mechanical components.',
      specs: { Material: 'Aluminium alloy (6061-T6) ,Stainless steel SS304 ,Mild steel', Process: 'Welding' }
    },
    {
      name: 'Reducer',
      image: 'assets/images/parts/part6.png',
      description: 'A mechanical device used to reduce the speed of a rotating shaft while increasing its torque.',
      specs: { Material: 'Aluminium alloy (6061-T6) ,Stainless steel SS304 ,Engineered plastics', Process: 'Taper machining' }
    },
    {
      name: 'Multi-Port Pipe Manifold',
      image: 'assets/images/parts/part7.png',
      description: 'A pipe manifold with multiple ports for connecting different fluid lines.',
      specs: { Material: 'Aluminium alloy (6061-T6) ,Stainless steel SS304 ,Ductile iron', Process: 'CNC machining' }
    },
  ],

  // ===== 3. MY ASSEMBLY =====
  assemblies: [
  { name: '4-Axis Robotic Arm', model: 'assets/models/robot-arm.glb' }
],

  // ===== 4. ASSEMBLE YOURSELF =====
  // snaps = the points where parts stick together
  builderParts: [
    { name: 'Shaft', shape: 'shaft', snaps: [[-1.5,0,0],[1.5,0,0]] },
    { name: 'Hub',   shape: 'hub',   snaps: [[-.6,0,0],[.6,0,0],[0,.3,0]] },
    { name: 'Gear',  shape: 'gear',  snaps: [[0,0,0]] },
    { name: 'Pin',   shape: 'pin',   snaps: [[0,-.4,0]] }
    // your own part: add a comma after the line above, then write
    // { name: 'My part', model: 'assets/models/parts/my-part.glb', snaps: [[0,0,0]] }
  ]
};

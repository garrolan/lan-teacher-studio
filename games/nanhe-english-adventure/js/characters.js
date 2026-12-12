/* Rounded, articulated character models. All geometry is created locally. */
window.NanheCharacter = (() => {
  const T = THREE;
  const sphere = new T.SphereGeometry(1, 18, 14);
  const materials = new Map();
  function ellipsoid(parent, color, x, y, z, width, height, depth) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color, roughness:.74}));
    const mesh = new T.Mesh(sphere, materials.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(width,height,depth);
    parent.add(mesh);
    return mesh;
  }
  function joint(parent,x,y,z) {
    const group = new T.Group();
    group.position.set(x,y,z);
    parent.add(group);
    return group;
  }
  function create(options = {}) {
    const {shirtColor=0xffcb36,pantsColor=0x2c416a,skinColor=0xffcead,hairColor=0x382630,
      hasCap=false,capColor=0xffcd3d,hasBackpack=false,longHair=false,backpackColor=0x397ca6,
      uniform=false,adult=false,glasses=false} = options;
    const root = new T.Group();
    const body = joint(root,0,0,0);
    const white=0xfff8e8, shoe=0x324454, sock=0xfffbef;
    const make = (color,x,y,z,w,h,d)=>ellipsoid(body,color,x,y,z,w,h,d);
    make(shirtColor,0,1.15,0,.43,.51,.273);
    make(pantsColor,0,.78,0,.39,.19,.25);
    if (uniform) {
      const front = shirtColor===0xffcb36 ? white : 0x82ddf0;
      make(front,0,1.19,.188,.30,.37,.104);
      make(white,0,1.58,0,.25,.08,.18);
      make(0xffda38,-.15,1.37,.279,.064,.045,.015).rotation.z=.38;
      make(0xffda38,-.065,1.37,.285,.063,.045,.015).rotation.z=-.38;
    }
    const head=joint(body,0,2.05,.025);
    const face=(color,x,y,z,w,h,d)=>ellipsoid(head,color,x,y,z,w,h,d);
    face(skinColor,0,0,0,.52,.485,.437);
    face(skinColor,-.49,-.018,0,.10,.142,.095);
    face(skinColor,.49,-.018,0,.10,.142,.095);
    face(hairColor,0,.25,-.068,.535,.32,.437);
    for(let index=0;index<5;index++){
      const x=(index-2)*.15;
      face(hairColor,x,.275-Math.abs(index-2)*.025,.292,.158,.22-index*.018,.145).rotation.z=.44;
    }
    face(hairColor,-.431,.065,.068,.085,.235,.226).rotation.z=-.16;
    face(hairColor,.431,.07,.068,.085,.23,.218).rotation.z=.13;
    if (longHair) {
      face(hairColor,0,-.18,-.28,.449,.52,.19);
      for(const side of [-1,1]){
        face(hairColor,side*.44,-.29,-.127,.165,.40,.157).rotation.z=side*.23;
        face(0xffc73b,side*.43,.155,-.028,.12,.064,.099).rotation.z=side*.35;
      }
    }
    const eyes=joint(head,0,.013,0);
    for (const side of [-1,1]) {
      ellipsoid(eyes,0x332633,side*.178,0,.392,.094,.141,.046).rotation.z=side*.10;
      ellipsoid(eyes,0xfffcf4,side*.178+.024,.042,.433,.029,.044,.013);
      face(0xf5a490,side*.284,-.117,.349,.10,.044,.031);
      face(hairColor,side*.173,.173,.377,.096,.019,.025).rotation.z=side*.1;
      if (glasses) face(0xa37358,side*.177,.035,.375,.121,.138,.029);
    }
    face(0xffbf9f,0,-.093,.43,.049,.051,.042);
    const mouth=face(0x8f4a54,0,-.21,.389,.092,.037,.027);
    face(0xffb5a8,0,-.222,.408,.044,.013,.009);
    if (hasCap) {
      face(capColor,0,.428,-.042,.511,.215,.445);
      face(capColor,.02,.359,.381,.392,.046,.238).rotation.x=.15;
      face(0xfff4c6,0,.488,.35,.128,.063,.055);
    }
    if (hasBackpack) {
      make(backpackColor,0,1.165,-.296,.346,.377,.225);
      make(0xefe4b9,0,1.143,-.501,.172,.121,.038);
      for(const side of [-1,1]) make(backpackColor,side*.27,1.36,.197,.049,.241,.072).rotation.z=-side*.13;
    }
    const limbs={};
    for (const [side,name] of [[-1,'left'],[1,'right']]) {
      const arm=limbs[name+'Arm']=joint(body,side*.397,1.45,0);
      ellipsoid(arm,shirtColor,side*.055,-.137,0,.144,.239,.135).rotation.z=side*.17;
      ellipsoid(arm,skinColor,side*.119,-.37,.014,.109,.179,.104).rotation.z=side*.14;
      ellipsoid(arm,skinColor,side*.135,-.475,.024,.116,.108,.104);
      const leg=limbs[name+'Leg']=joint(body,side*.189,.698,0);
      ellipsoid(leg,pantsColor,0,-.131,0,.154,.264,.155);
      ellipsoid(leg,adult?pantsColor:skinColor,0,-.363,.015,.113,.224,.109);
      ellipsoid(leg,sock,0,-.509,.012,.118,.105,.106);
      ellipsoid(leg,shoe,0,-.591,.083,.146,.097,.214);
      ellipsoid(leg,white,0,-.636,.088,.151,.047,.216);
    }
    if(adult){body.scale.set(1.06,1.10,1.06);head.scale.setScalar(.92)}
    root.userData.parts={...limbs,body,head,eyes,mouth,phase:0};
    return root;
  }
  return {create};
})();

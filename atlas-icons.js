(function (root) {
  'use strict';

  var PI = Math.PI;
  var TAU = PI * 2;

  root.atlasIcons = function atlasIcons(s) {
    var H = !!s.hero;

    function n(heroN, pinN) {
      return H ? heroN : pinN;
    }

    function mix(a, b, t) {
      return a + (b - a) * t;
    }

    function limb(a, b, r, col) {
      s.rod(a, b, r, col, n(7, 5), r * 0.82);
    }

    function lotusSeat(x, y, z, r, petal, core) {
      var i, a, px, pz, petals;
      s.cyl(x, y, z, r * 0.62, r * 0.78, 0.045, core, n(16, 10));
      s.cyl(x, y + 0.028, z, r * 0.42, r * 0.50, 0.03, petal, n(14, 8));
      petals = n(12, 8);
      for (i = 0; i < petals; i++) {
        a = i / petals * TAU + 0.12;
        px = x + Math.sin(a) * r * 0.70;
        pz = z + Math.cos(a) * r * 0.70;
        s.orb(px, y + 0.012, pz, r * 0.26, r * 0.09, r * 0.16, i % 2 ? petal : core, n(7, 5));
      }
    }

    function buddhaFace(x, y, z, sc, skin, hair, opt) {
      opt = opt || {};
      var eye = opt.eye == null ? 0x2a2218 : opt.eye;
      var lip = opt.lip == null ? 0x8a4a3c : opt.lip;
      s.orb(x, y, z, 0.088 * sc, 0.098 * sc, 0.082 * sc, skin, n(11, 7));
      if (!opt.cropped) {
        s.orb(x, y + 0.092 * sc, z - 0.008 * sc, 0.048 * sc, 0.052 * sc, 0.046 * sc, hair, n(9, 6));
        s.orb(x, y + 0.142 * sc, z - 0.004 * sc, 0.024 * sc, 0.026 * sc, 0.024 * sc, hair, n(8, 5));
      }
      if (opt.crown) {
        s.cyl(x,y+.096*sc,z,.092*sc,.064*sc,.088*sc,opt.crown,n(14,7));
        for (let i=-2;i<=2;i++) {
          const h=(.067-.012*Math.abs(i))*sc;
          s.cyl(x+i*.031*sc,y+.126*sc,z+(.056-.01*Math.abs(i))*sc,.024*sc,.002*sc,h,opt.crown,6);
        }
        s.cyl(x, y + 0.108 * sc, z, 0.062 * sc, 0.050 * sc, 0.028 * sc, opt.crown, n(10, 6));
        s.orb(x, y + 0.138 * sc, z + 0.01 * sc, 0.018 * sc, 0.022 * sc, 0.016 * sc, opt.crown, n(7, 5));
      }
      s.orb(x - 0.092 * sc, y - 0.018 * sc, z + 0.004 * sc, 0.020 * sc, 0.058 * sc, 0.016 * sc, skin, n(7, 5));
      s.orb(x + 0.092 * sc, y - 0.018 * sc, z + 0.004 * sc, 0.020 * sc, 0.058 * sc, 0.016 * sc, skin, n(7, 5));
      s.orb(x - 0.092 * sc, y - 0.062 * sc, z + 0.004 * sc, 0.016 * sc, 0.018 * sc, 0.014 * sc, skin, n(6, 4));
      s.orb(x + 0.092 * sc, y - 0.062 * sc, z + 0.004 * sc, 0.016 * sc, 0.018 * sc, 0.014 * sc, skin, n(6, 4));
      s.orb(x - 0.030 * sc, y + 0.014 * sc, z + 0.068 * sc, 0.016 * sc, 0.008 * sc, 0.008 * sc, eye, n(6, 4));
      s.orb(x + 0.030 * sc, y + 0.014 * sc, z + 0.068 * sc, 0.016 * sc, 0.008 * sc, 0.008 * sc, eye, n(6, 4));
      if (H) {
        s.rod([x - 0.046 * sc, y + 0.030 * sc, z + 0.064 * sc], [x - 0.014 * sc, y + 0.028 * sc, z + 0.070 * sc], 0.004 * sc, hair, 4);
        s.rod([x + 0.014 * sc, y + 0.028 * sc, z + 0.070 * sc], [x + 0.046 * sc, y + 0.030 * sc, z + 0.064 * sc], 0.004 * sc, hair, 4);
      }
      s.orb(x, y - 0.008 * sc, z + 0.076 * sc, 0.014 * sc, 0.020 * sc, 0.016 * sc, skin, n(6, 4));
      s.box(x, y - 0.040 * sc, z + 0.068 * sc, 0.032 * sc, 0.008 * sc, 0.010 * sc, lip);
      s.orb(x, y + 0.040 * sc, z + 0.072 * sc, 0.008 * sc, 0.008 * sc, 0.006 * sc, opt.urna == null ? 0xf0e0b0 : opt.urna, n(5, 4));
      if (opt.beard) {
        s.orb(x, y - 0.078 * sc, z + 0.030 * sc, 0.040 * sc, 0.055 * sc, 0.028 * sc, opt.beard, n(8, 5));
        s.orb(x - 0.028 * sc, y - 0.048 * sc, z + 0.050 * sc, 0.018 * sc, 0.012 * sc, 0.012 * sc, opt.beard, n(6, 4));
        s.orb(x + 0.028 * sc, y - 0.048 * sc, z + 0.050 * sc, 0.018 * sc, 0.012 * sc, 0.012 * sc, opt.beard, n(6, 4));
      }
    }

    function seatedBuddha(opt) {
      var sc = opt.sc || 1;
      var skin = opt.skin;
      var robe = opt.robe;
      var robe2 = opt.robe2 || robe;
      var hair = opt.hair || 0x3a2a22;
      var y0 = opt.y || 0;
      var gesture = opt.gesture || 'dhyana';
      s.at(opt.x || 0, y0, opt.z || 0, sc, opt.yaw || 0, function () {
        lotusSeat(0, 0.04, 0, 0.28, opt.petal || 0xe8b0b8, opt.core || 0xf0d070);
        s.orb(0, 0.16, 0.02, 0.20, 0.09, 0.16, robe, n(12, 8));
        s.orb(-0.12, 0.14, 0.08, 0.08, 0.05, 0.07, robe2, n(8, 5));
        s.orb(0.12, 0.14, 0.08, 0.08, 0.05, 0.07, robe2, n(8, 5));
        s.cyl(0, 0.30, 0, 0.13, 0.11, 0.22, robe, n(12, 8));
        s.orb(0, 0.40, 0.01, 0.15, 0.08, 0.10, robe2, n(10, 6));
        s.orb(-0.12, 0.40, 0, 0.06, 0.05, 0.05, robe, n(8, 5));
        s.orb(0.12, 0.40, 0, 0.06, 0.05, 0.05, robe, n(8, 5));
        if (opt.bareShoulder) {
          s.orb(0.08, 0.40, 0.04, 0.07, 0.05, 0.05, skin, n(8, 5));
        }
        s.cyl(0, 0.46, 0.01, 0.045, 0.040, 0.06, skin, n(8, 5));
        if (gesture === 'knee') {
          limb([-0.12, 0.38, 0.02], [-0.16, 0.22, 0.12], 0.032, robe);
          limb([0.12, 0.38, 0.02], [0.16, 0.22, 0.12], 0.032, robe);
          s.orb(-0.16, 0.20, 0.14, 0.035, 0.028, 0.04, skin, n(7, 5));
          s.orb(0.16, 0.20, 0.14, 0.035, 0.028, 0.04, skin, n(7, 5));
        } else if (gesture === 'abhaya') {
          limb([-0.12, 0.38, 0.02], [-0.10, 0.24, 0.12], 0.030, robe);
          s.orb(-0.08, 0.22, 0.14, 0.034, 0.026, 0.038, skin, n(7, 5));
          limb([0.12, 0.38, 0.02], [0.16, 0.46, 0.10], 0.030, robe);
          s.orb(0.17, 0.52, 0.12, 0.032, 0.040, 0.022, skin, n(7, 5));
        } else if (gesture === 'varada') {
          limb([-0.12, 0.38, 0.02], [-0.16, 0.28, 0.10], 0.030, robe);
          s.orb(-0.17, 0.24, 0.12, 0.030, 0.036, 0.020, skin, n(7, 5));
          limb([0.12, 0.38, 0.02], [0.10, 0.24, 0.12], 0.030, robe);
          s.orb(0.08, 0.22, 0.14, 0.034, 0.026, 0.038, skin, n(7, 5));
        } else {
          limb([-0.12, 0.36, 0.02], [-0.06, 0.22, 0.12], 0.030, robe);
          limb([0.12, 0.36, 0.02], [0.06, 0.22, 0.12], 0.030, robe);
          s.orb(0, 0.22, 0.14, 0.05, 0.028, 0.04, skin, n(8, 5));
        }
        buddhaFace(0, 0.56, 0.02, 1, skin, hair, opt.face);
      });
    }

    function standingBuddha(opt) {
      var sc = opt.sc || 1;
      var skin = opt.skin;
      var robe = opt.robe;
      var robe2 = opt.robe2 || robe;
      var hair = opt.hair || 0x3a2a22;
      s.at(opt.x || 0, opt.y || 0, opt.z || 0, sc, opt.yaw || 0, function () {
        lotusSeat(0, 0.04, 0, 0.22, opt.petal || 0xe8b0b8, opt.core || 0xf0d070);
        s.cyl(0, 0.274, 0, 0.146, 0.10, 0.408, robe, n(16, 9));
        if (H) {
          for(let i=-3;i<=3;i++) {
            const a=i*.403;
            limb([.14*Math.sin(a),.096,.14*Math.cos(a)],[.101*Math.sin(a-.24),.397,.103*Math.cos(a-.24)],.009,robe2);
          }
          for(let i=0;i<3;i++) s.line([[.096,.537-.026*i,.03],[.025,.461-.022*i,.107],[-.099,.376-.026*i,.046]],.008,robe2,5);
        }
        s.orb(0, 0.48, 0.01, 0.14, 0.10, 0.09, robe2, n(10, 6));
        s.orb(-0.12, 0.50, 0, 0.055, 0.05, 0.05, robe, n(8, 5));
        s.orb(0.12, 0.50, 0, 0.055, 0.05, 0.05, robe, n(8, 5));
        if (opt.bareShoulder) s.orb(0.08, 0.50, 0.04, 0.06, 0.05, 0.045, skin, n(8, 5));
        s.cyl(0, 0.58, 0.01, 0.042, 0.038, 0.07, skin, n(8, 5));
        const g=opt.gesture;
        if (g==='abhaya'||g==='wheel'||g==='staff') {
          limb([-.12,.498,0],[-.176,.373,.052],.061,robe2);
          limb([-.176,.373,.052],[-.185,.509,.148],.043,robe);
          s.orb(-.185,.535,.151,.032,.051,.018,skin,n(9,6));
          s.orb(-.148,.528,.154,.012,.024,.013,skin,6);
          limb([.113,.482,0],[.158,.348,.053],.061,robe2);
          if(g==='abhaya') {
            limb([.158,.348,.053],[.165,.233,.091],.042,robe);
            s.orb(.165,.215,.095,.027,.047,.02,skin,8);
          } else {
            limb([.155,.347,.047],[.112,.439,.151],.046,robe);
            s.orb(.107,.444,.175,.045,.016,.024,skin,7);
            if(g==='wheel') {
              for(let i=0;i<10;i++){
                const rim=a=>[.109+.061*Math.cos(a),.512+.061*Math.sin(a),.176];
                s.rod(rim(TAU*i/10),rim(TAU*(i+1)/10),.009,0xffd877,5);
                s.rod([.109,.512,.176],rim(TAU*i/10),.004,0xffce62,4);
              }
            } else {
              s.orb(.107,.493,.172,.041,.043,.041,0xfacc71,10);
              s.cyl(-.19,.429,.166,.011,.011,.933,0xc69a57,7);
              for(let j=-1;j<=1;j++) for(let i=0;i<12;i++){
                const rim=a=>[-.19+.042*j+.037*Math.cos(a),.834-.033*Math.abs(j)+.062*Math.sin(a),.166];
                s.rod(rim(TAU*i/12),rim(TAU*(i+1)/12),.006,0xe7bc70,4);
              }
            }
          }
        } else if(g==='book'||g==='beads'||g==='flower'){
          for(let f of [-1,1]){
            limb([f*.119,.48,0],[f*.131,.337,.059],.061,robe);
            limb([f*.131,.337,.059],[f*.048,.408,.16],.048,robe2);
            s.orb(f*.043,.42,.177,.034,.021,.019,skin,7);
          }
          if(g==='book') {
            s.box(0,.457,.171,.164,.059,.079,0xd6a349);
            s.box(0,.456,.171,.168,.028,.086,0xffefbf);
          } else if(g==='beads'){
            for(let i=0;i<20;i++)s.orb(.065*Math.sin(i*TAU/20),.353+.079*Math.cos(i*TAU/20),.206,.012,.012,.012,0xc29b50,6);
          } else {
            s.rod([0,.405,.175],[.08,.634,.174],.008,0xb49240,5);
            for(let i=-2;i<=2;i++)s.orb(.08+i*.02,.638-i*i*.005,.174,.021,.054,.021,0xf0b499,7);
          }
        } else if (opt.gesture === 'vase') {
          limb([-0.12, 0.48, 0.02], [-0.10, 0.34, 0.10], 0.028, robe);
          limb([0.12, 0.48, 0.02], [0.10, 0.36, 0.12], 0.028, robe);
          s.orb(0.02, 0.34, 0.14, 0.028, 0.040, 0.024, 0xf4f0e6, n(8, 5));
          s.cyl(0.02, 0.40, 0.14, 0.012, 0.010, 0.04, 0xf4f0e6, n(6, 4));
        } else {
          limb([-0.12, 0.48, 0.02], [-0.15, 0.26, 0.05], 0.028, robe);
          limb([0.12, 0.48, 0.02], [0.15, 0.26, 0.05], 0.028, robe);
          s.orb(-0.15, 0.22, 0.06, 0.026, 0.030, 0.018, skin, n(7, 5));
          s.orb(0.15, 0.22, 0.06, 0.026, 0.030, 0.018, skin, n(7, 5));
        }
        s.orb(-0.05, 0.10, 0.04, 0.04, 0.03, 0.06, robe2, n(7, 5));
        s.orb(0.05, 0.10, 0.04, 0.04, 0.03, 0.06, robe2, n(7, 5));
        buddhaFace(0, 0.70, 0.02, 1, skin, hair, opt.face);
      });
    }

    function haloDisk(x, y, z, r, col) {
      s.orb(x, y, z, r, r, 0.014, col, n(16, 10));
      s.orb(x, y, z + 0.008, r * 0.72, r * 0.72, 0.010, 0xf4e0a0, n(14, 8));
    }

    function brickPagoda(x, z, stories, w0, storyH, wall, eave, taper) {
      var i, w, y, ww;
      w = w0;
      y = 0.04;
      s.box(x, 0.03, z, w0 * 1.22, 0.06, w0 * 1.22, 0x8a8070);
      for (i = 0; i < stories; i++) {
        ww = w;
        s.box(x, y + storyH * 0.5, z, ww, storyH, ww, wall);
        s.box(x, y + storyH * 0.52, z + ww * 0.51, ww * 0.16, storyH * 0.28, 0.012, 0x2a2420);
        if (H) {
          s.box(x + ww * 0.51, y + storyH * 0.52, z, 0.012, storyH * 0.28, ww * 0.16, 0x2a2420);
        }
        s.box(x, y + storyH + 0.014, z, ww * 1.28, 0.028, ww * 1.28, eave);
        y += storyH + 0.028;
        w *= taper;
      }
      s.cyl(x, y + 0.05, z, 0.018, 0.008, 0.10, 0xc4a45a, n(8, 5));
      s.orb(x, y + 0.12, z, 0.016, 0.016, 0.016, 0xd4b45a, n(6, 4));
    }

    function densePagoda(x, z, stories, w0, wall, eave) {
      var i, w, y, h;
      w = w0;
      y = 0.05;
      s.box(x, 0.03, z, w0 * 1.18, 0.06, w0 * 1.18, 0xd8d0c0);
      s.box(x, 0.10, z, w0 * 0.92, 0.10, w0 * 0.92, wall);
      y = 0.16;
      for (i = 0; i < stories; i++) {
        h = 0.028;
        s.box(x, y + h * 0.5, z, w, h, w, wall);
        s.box(x, y + h + 0.012, z, w * 1.34, 0.022, w * 1.34, eave);
        y += h + 0.022;
        w *= 0.955;
      }
      s.cyl(x, y + 0.06, z, 0.016, 0.006, 0.12, 0xc8b070, n(8, 5));
    }

    function archZ(x, y, z, r, thick, col) {
      var i, steps, a0, a1, p0, p1;
      steps = n(10, 6);
      for (i = 0; i < steps; i++) {
        a0 = PI * i / steps;
        a1 = PI * (i + 1) / steps;
        p0 = [x + Math.cos(a0) * r, y + Math.sin(a0) * r, z];
        p1 = [x + Math.cos(a1) * r, y + Math.sin(a1) * r, z];
        s.rod(p0, p1, thick, col, n(6, 4));
      }
    }

    function grotto() {
      var i, j;
      s.rock(-0.28, 0, -0.10, 0.28, 0.92, 0.22, 0xc4a06a);
      s.rock(0.30, 0, -0.12, 0.26, 0.88, 0.20, 0xb89058);
      s.rock(0.02, 0, -0.22, 0.42, 1.02, 0.18, 0xc8a46e);
      s.box(0, 0.46, -0.08, 0.62, 0.88, 0.16, 0xbe9a62);
      if (H) {
        for (i = 0; i < 7; i++) {
          for (j = 0; j < 5; j++) {
            s.orb(-0.28 + i * 0.09, 0.18 + j * 0.16, 0.02, 0.03, 0.025, 0.02, (i + j) % 2 ? 0xb89058 : 0xd0b078, 5);
          }
        }
      }
      s.box(0, 0.08, 0.10, 0.50, 0.10, 0.22, 0xb89058);
      seatedBuddha({
        y: 0.08,
        z: 0.06,
        sc: 1.18,
        skin: 0xd4b07a,
        robe: 0xc49a62,
        robe2: 0xb88850,
        hair: 0x5a4030,
        petal: 0xc4a06a,
        core: 0xb89058,
        gesture: 'dhyana',
        bareShoulder: true,
        face: { eye: 0x3a2a20, lip: 0x8a5a40, urna: 0xe8d090 }
      });
    }

    function longmen() {
      s.box(0, 0.42, -0.16, 0.78, 0.80, 0.14, 0xb8a888);
      s.rock(-0.36, 0, -0.18, 0.16, 0.70, 0.12, 0xa89878);
      s.rock(0.36, 0, -0.18, 0.16, 0.68, 0.12, 0xa09070);
      haloDisk(0, 0.66, -0.10, 0.28, 0xe8c878);
      seatedBuddha({
        y: 0.02,
        z: 0.04,
        sc: 1.12,
        skin: 0xd8c4a0,
        robe: 0xc8b090,
        robe2: 0xb8a080,
        hair: 0x4a3a30,
        petal: 0xd8c8a8,
        core: 0xc8b898,
        gesture: 'abhaya',
        face: { eye: 0x2a2218, lip: 0x8a5a48 }
      });
      standingBuddha({
        x: -0.28,
        z: 0.10,
        sc: 0.62,
        skin: 0xd0bc98,
        robe: 0xb8a888,
        robe2: 0xa89878,
        hair: 0x3a3028,
        petal: 0xc8b898,
        core: 0xb8a888,
        gesture: 'down'
      });
      standingBuddha({
        x: 0.28,
        z: 0.10,
        sc: 0.62,
        skin: 0xd0bc98,
        robe: 0xb8a888,
        robe2: 0xa89878,
        hair: 0x3a3028,
        petal: 0xc8b898,
        core: 0xb8a888,
        gesture: 'down'
      });
      s.at(-0.46, 0, 0.16, 0.58, 0.2, function () {
        s.cyl(0, 0.22, 0, 0.07, 0.06, 0.32, 0x8a7860, n(8, 5));
        s.orb(0, 0.44, 0.02, 0.07, 0.07, 0.06, 0xc4a888, n(8, 5));
        s.orb(0, 0.52, 0, 0.04, 0.03, 0.04, 0x3a3028, n(6, 4));
        limb([-0.07, 0.40, 0], [-0.14, 0.52, 0.06], 0.022, 0x8a7860);
        limb([0.07, 0.40, 0], [0.16, 0.28, 0.08], 0.022, 0x8a7860);
        s.box(0.16, 0.22, 0.10, 0.04, 0.16, 0.03, 0x6a5a48);
      });
      s.at(0.46, 0, 0.16, 0.58, -0.2, function () {
        s.cyl(0, 0.22, 0, 0.07, 0.06, 0.32, 0x8a7860, n(8, 5));
        s.orb(0, 0.44, 0.02, 0.07, 0.07, 0.06, 0xc4a888, n(8, 5));
        s.orb(0, 0.52, 0, 0.04, 0.03, 0.04, 0x3a3028, n(6, 4));
        limb([0.07, 0.40, 0], [0.14, 0.52, 0.06], 0.022, 0x8a7860);
        limb([-0.07, 0.40, 0], [-0.16, 0.28, 0.08], 0.022, 0x8a7860);
        s.box(-0.16, 0.22, 0.10, 0.04, 0.16, 0.03, 0x6a5a48);
      });
    }

    function leshan() {
      const stone=0xcc916b, robe=0xba7454, dark=0x42372f;
      s.rock(0,0,-.30,.54,1.084,.226,0x9b5137);
      for (let side of [-1,1]){
        for(let j=0;j<5;j++) {
          const x=side*(.342+.032*j),z=-.265+.117*j,h=.995-j*.103+.14*s.rand();
          s.rock(x,0,z,.19,h,.17,j%2?0xb16947:0x995237);
          s.orb(x,h-.055,z,.14,.091,.14,0x496538,n(8,6));
          s.tree(x,h-.042,z,.173,'round',0x34563a);
        }
      }
      s.path([[-.56,.256],[-.204,.422],[.25,.414],[.548,.269]],.255,.025,0x267773);
      // The feet reach the river and the two long hands rest on the knees.
      s.cyl(0,.515,-.031,.229,.18,.36,robe,12,.88);
      s.orb(0,.675,-.041,.244,.141,.173,stone,n(12,8));
      for (let d of [-1,1]) {
        s.rod([d*.113,.392,-.01],[d*.148,.349,.199],.119,robe,n(10,6));
        s.cyl(d*.148,.217,.192,.086,.11,.332,robe,n(10,7));
        s.orb(d*.148,.089,.276,.103,.069,.152,stone,9);
        if(H) for(let i=-2;i<=2;i++)
          s.orb(d*.148+i*.035,.079,.396-i*i*.007,.023,.038,.039,stone,6);
        const a=[d*.189,.637,-.006],b=[d*.23,.52,.087],c=[d*.177,.425,.184];
        limb(a,b,.083,robe);limb(b,c,.061,robe);
        s.orb(d*.161,.408,.22,.058,.044,.085,stone,8);
        if(H)for(let k=-1;k<=2;k++)s.rod([d*.16+.021*k,.414,.249],[d*.16+.021*k,.356,.311],.012,stone,5);
      }
      for(let j=0;j<4;j++) s.line([[-.19,.696-j*.029,.047],[.03,.595-j*.031,.159],[.195,.689-j*.043,.048]],.009,robe,5);
      s.cyl(0,.752,-.025,.118,.099,.145,stone,10);
      buddhaFace(0,.872,-.022,1.79,stone,dark,{cropped:true,eye:dark,lip:0x713c2c});
      s.orb(0,1.014,-.041,.172,.09,.158,dark,12);
      if(H) for(let j=0;j<3;j++){
        const count=18-j*3,r=.158-.026*j;
        for(let i=0;i<count;i++){
          const a=TAU*i/count;
          s.orb(r*Math.sin(a),.986+.045*j,-.037+r*Math.cos(a),.032,.032,.032,0x534537,6);
        }
      }
      for(let i=-3;i<=3;i++) s.tree(i*.078,1.011,-.298,.156+.074*s.rand(),'round',0x3b673e);
    }

    function lotusBase(x,r,y,shade){
      s.cyl(x,y*.39,0,r,r*.88,y*.78,shade,n(28,13));
      s.cyl(x,y*.747,0,r*.907,r*.912,.025,0xd7b370,n(28,13));
      lotusSeat(x,y,0,r,0xdab269,shade);
    }

    function standing() {
      lotusBase(0,.316,.105,0x655337);
      standingBuddha({y:.113,sc:1.359,skin:0x977844,robe:0x745c35,robe2:0x8b703f,
        hair:0x4d432b,petal:0xbfa360,core:0xa58243,gesture:'abhaya',face:{urna:0xf7d27b}});
    }

    function zhongyuan() {
      for(let i=0;i<3;i++) lotusBase(0,.397-.057*i,.113*(i+1),i===0?0x9a4530:0xc88b31);
      standingBuddha({y:.342,sc:1.146,skin:0xf8cc6a,robe:0xe6a337,robe2:0xf8be43,
        hair:0xa06c30,petal:0xe5a737,core:0xbf7c26,gesture:'abhaya'});
    }

    function longkou(){
      s.cyl(0,.122,0,.456,.382,.236,0xd2bea1,n(30,14));
      s.cyl(0,.241,0,.419,.419,.038,0xece2c9,n(30,14));
      for(let i=0;i<24;i++) {
        const a=i*TAU/24;
        s.box(.406*Math.sin(a),.133,.406*Math.cos(a),.056,.13,.027,0x836a4e,a);
      }
      seatedBuddha({y:.245,sc:1.43,skin:0x8b8169,robe:0x706551,robe2:0x8b7f66,hair:0x3b3b32,
        petal:0x73654b,core:0x99866a,gesture:'abhaya'});
    }

    function dizang() {
      lotusBase(0,.324,.112,0x70513d);
      standingBuddha({y:.12,sc:1.41,skin:0x987557,robe:0x583e2e,robe2:0x846141,hair:0x594838,
        petal:0x997250,core:0x846349,gesture:'staff',face:{cropped:true}});
    }

    function putuo() {
      lotusBase(0,.312,.126,0x937239);
      standingBuddha({y:.122,sc:1.334,skin:0xe4bc62,robe:0xb28c43,robe2:0xceab53,hair:0x755326,
        petal:0xcd9e49,core:0xa78435,gesture:'wheel',face:{crown:0xffde80}});
    }

    function bigbuddha() {
      seatedBuddha({
        sc: 1.28,
        skin: 0xb89048,
        robe: 0xa88038,
        robe2: 0x987430,
        hair: 0x5a4820,
        petal: 0xc4a050,
        core: 0xb89040,
        gesture: 'abhaya',
        bareShoulder: true,
        face: { eye: 0x2a2210, lip: 0x7a4a28, urna: 0xe8d070 }
      });
    }

    function guanyin() {
      const triple=s.id==='海南-0';
      const white=0xfffaec;
      if(triple) {
        s.cyl(0,.042,0,.33,.268,.112,0xeee1bc,20);
        lotusSeat(0,.10,0,.335,0xf2d7bb,0xecc880);
        s.cyl(0,.227,0,.206,.15,.244,white,16);
      }
      for(let i=0;i<(triple?3:1);i++) {
        const a=i*TAU/3, off=triple ? .104:0;
        standingBuddha({
          sc:triple?1.14:1.24,x:off*Math.sin(a),y:triple ? .089:0,z:off*Math.cos(a),yaw:a,
          skin:white,robe:white,robe2:0xece8df,hair:0xddcdaf,
          petal:0xf6dec6,core:0xf2deb3,gesture:triple?['book','beads','flower'][i]:'vase',
          face:{crown:0xdfb75f,eye:0x755b42,lip:0xbe7961,urna:0xebc164}
        });
      }
    }

    function seatwhite() {
      seatedBuddha({
        sc: 1.20,
        skin: 0xf4efe6,
        robe: 0xf6f2ea,
        robe2: 0xeae4d8,
        hair: 0x3a342c,
        petal: 0xf0d0d4,
        core: 0xf4e8c8,
        gesture: 'varada',
        face: { crown: 0xe8d8a0, eye: 0x3a342c, lip: 0xc08078, urna: 0xf8f0d8 }
      });
    }

    function oldmaster() {
      var stone = 0xb8b0a0;
      var stone2 = 0xa8a090;
      lotusSeat(0, 0.04, 0, 0.26, 0xa8a090, 0x989080);
      s.orb(0, 0.16, 0.02, 0.20, 0.10, 0.16, stone, n(12, 8));
      s.cyl(0, 0.32, 0, 0.14, 0.12, 0.24, stone, n(12, 8));
      s.orb(0, 0.44, 0.02, 0.16, 0.08, 0.10, stone2, n(10, 6));
      limb([-0.12, 0.40, 0.02], [-0.08, 0.26, 0.12], 0.034, stone);
      limb([0.12, 0.40, 0.02], [0.08, 0.26, 0.12], 0.034, stone);
      s.orb(0, 0.26, 0.14, 0.06, 0.03, 0.04, stone, n(8, 5));
      s.orb(0, 0.58, 0.02, 0.10, 0.11, 0.09, stone, n(11, 7));
      s.orb(0, 0.68, -0.01, 0.05, 0.04, 0.05, stone2, n(8, 5));
      s.orb(0, 0.74, 0, 0.022, 0.022, 0.022, stone2, n(7, 5));
      s.orb(-0.10, 0.56, 0.01, 0.022, 0.05, 0.016, stone, n(7, 5));
      s.orb(0.10, 0.56, 0.01, 0.022, 0.05, 0.016, stone, n(7, 5));
      s.orb(-0.032, 0.59, 0.09, 0.016, 0.008, 0.008, 0x3a342c, n(6, 4));
      s.orb(0.032, 0.59, 0.09, 0.016, 0.008, 0.008, 0x3a342c, n(6, 4));
      s.orb(0, 0.565, 0.10, 0.014, 0.018, 0.014, stone, n(6, 4));
      s.box(0, 0.535, 0.09, 0.03, 0.008, 0.01, 0x6a5a4c);
      s.orb(0, 0.50, 0.05, 0.05, 0.08, 0.03, 0xd8d0c4, n(8, 5));
      s.orb(-0.03, 0.545, 0.08, 0.02, 0.012, 0.012, 0xd8d0c4, n(6, 4));
      s.orb(0.03, 0.545, 0.08, 0.02, 0.012, 0.012, 0xd8d0c4, n(6, 4));
      if (H) {
        s.rod([-0.05, 0.61, 0.08], [-0.016, 0.608, 0.09], 0.004, 0x5a5048, 4);
        s.rod([0.016, 0.608, 0.09], [0.05, 0.61, 0.08], 0.004, 0x5a5048, 4);
      }
    }

    function tao() {
      s.box(0, 0.04, 0, 0.72, 0.08, 0.36, 0xc8b898);
      s.box(-0.26, 0.28, 0, 0.16, 0.44, 0.16, 0x8a3030);
      s.box(0.26, 0.28, 0, 0.16, 0.44, 0.16, 0x8a3030);
      s.box(0, 0.42, 0, 0.52, 0.16, 0.14, 0x9a3830);
      s.box(0, 0.28, 0.02, 0.22, 0.36, 0.06, 0x2a2018);
      s.roof(0, 0.50, 0, 0.78, 0.40, 0.16, 0x3a4a48, 0xc4a45a);
      s.roof(-0.26, 0.50, 0, 0.24, 0.24, 0.10, 0x3a4a48, 0xc4a45a);
      s.roof(0.26, 0.50, 0, 0.24, 0.24, 0.10, 0x3a4a48, 0xc4a45a);
      s.box(0, 0.46, 0.10, 0.28, 0.08, 0.03, 0xc43a32);
      s.cyl(0, 0.70, 0, 0.03, 0.012, 0.10, 0xc4a45a, n(8, 5));
      if (H) {
        s.box(-0.26, 0.22, 0.09, 0.08, 0.12, 0.02, 0x2a3d42);
        s.box(0.26, 0.22, 0.09, 0.08, 0.12, 0.02, 0x2a3d42);
      }
    }

    function potala() {
      const white=0xfff5df, stripe=0x713127, black=0x382320;
      // A battered facade, with dark timber window frames set into the slope.
      function palace(x,y,z,w,h,d,col,cols,rows) {
        const bottom=w*.57, top=w*.50;
        const corners=(half,yy,depth)=>[[-half,depth],[half,depth],[half,-depth],[-half,-depth]].map(p=>[x+p[0],yy,z+p[1]]);
        const a=corners(bottom,y,d*.60), b=corners(top,y+h,d*.5);
        for(let i=0;i<4;i++) s.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],col);
        s.box(x,y+h-.005,z,w+.011,.028,d+.01,stripe);
        s.box(x,y+h+.014,z,w+.022,.015,d+.026,white);
        for(let row=0;row<rows;row++){
          const t=1-(row+.54)*Math.min(.096,h/(rows+.45))/h-.023/h;
          const yy=y+h*t,face=d*(.60-.10*t);
          for(let i=0;i<cols;i++) {
            let xx=x+w*.92*((i+.5)/cols-.5);
            const ww=.58*w/cols;
            s.box(xx,yy,z+face,ww,.051,.015,black);
            if (H) {
              s.box(xx,yy+.026,z+face+.004,ww*1.25,.008,.018,col===white?stripe:0xf8e3b4);
              s.box(xx,yy,z+face+.008,.004,.041,.004,0xac785c);
              s.box(xx,yy,z-face,ww,.052,.018,black);
            }
          }
        }
      }
      s.rock(0,0,-.083,.758,.591,.397,0x87725f);
      for(let side of [-1,1]) {
        s.rock(side*.491,0,-.045,.307,.389,.309,0x998471);
        palace(side*.539,.14,-.057,.291,.394,.359,white,4,3);
        palace(side*.417,.29,-.078,.235,side>0 ? .427:.371,.353,white,4,3);
        palace(side*.676,.052,.058,.148,.268,.213,white,2,2);
        for(let j=0;j<3;j++){
          let yd=.045+j*.109;
          for(let k=0;k<11;k++){
            const x=side*(.175+.364*(j%2 ? 10-k : k)/10);
            const h=yd+k*.01, z=.379-j*.064;
            s.box(x,h*.5,z,.038,h,.072,white);
            s.box(x,h+.01,z,.038,.02,.061,0x9b7358);
            s.box(x,h+.031,z+.032,.039,.049,.013,white);
          }
        }
        for (let i=0;i<5;i++) s.tree(side*(.62+i*.035),.002,.292-i*.09,.18+(i%3)*.034,'round',0x54753d);
      }
      palace(-.02,.261,-.082,.684,.437,.516,white,10,3);
      palace(-.048,.537,-.07,.55,.416,.394,0x952f21,9,4);
      palace(-.122,.774,-.093,.345,.267,.304,0xa33d2b,6,2);
      palace(.208,.64,-.088,.15,.217,.309,0x86291e,2,2);
      palace(.012,.103,.22,.279,.332,.149,white,4,2);
      s.box(0,.087,.436,.287,.171,.108,white);
      s.box(0,.062,.494,.091,.126,.012,black);
      s.box(0,.177,.438,.298,.022,.128,stripe);
      for (let [x,y,z,w] of [[-.218,1.058,-.079,.139],[-.056,1.058,-.075,.146],[.112,.972,-.042,.142],[.378,.735,-.072,.108],[-.435,.68,-.083,.116]]) {
        s.box(x,y+.018,z,w*.85,.064,.103,stripe);
        s.roof(x,y+.047,z,w,.121,.049,0xe6a125,0xffdb69);
        s.cyl(x,y+.104,z,.012,.003,.052,0xffde75,6);
      }
    }

    function jokhang() {
      const isJokhang=s.id==='西藏-1';
      const white=0xfff5db,band=0x822f24,gold=0xf0ac34,shine=0xffdf70;
      function hall(x,z,w,d,h,roof){
        s.box(x,h*.5,z,w,h,d,white);
        s.box(x,h-.036,z,w+.009,.072,d+.012,band);
        s.box(x,h,z,w+.021,.014,d+.028,0xffda91);
        const c=Math.max(3,Math.floor(w/.073));
        for(let i=0;i<c;i++) {
          const xx=x+w*((i+.5)/c-.5)*.95;
          for(let j=0;j<2;j++){
            const y=h-.128-j*.092;
            s.box(xx,y,z+d*.50,.04,.052,.018,0x362721);
            if(H) s.box(xx,y+.028,z+d*.50+.005,.056,.009,.024,band);
          }
        }
        if(roof) {
          s.box(x,h+.065,z,w*.68,.13,d*.7,band);
          s.roof(x,h+.11,z,w*.96,d*.92,.11,gold,shine);
          s.cyl(x,h+.242,z,.023,.007,.077,shine,7);
        }
      }
      if(s.id==='西藏-2') {
        hall(0,0,.602,.523,.379,true);
        s.roof(0,.342,0,.801,.642,.17,0x944432,0xd98946);
        for (let f of [-1,1])s.tree(f*.414,0,-.087,.546,'pine',0x37583a);
        return;
      }
      const offset=s.id==='西藏-3' ? .166:0;
      hall(-.014,-.149,.516,.374,.628+offset,true);
      for(let f of [-1,1]){
        hall(.407*f,-.149,.287,.329,.502+offset*f,true);
        hall(.473*f,.113,.255,.215,.313,false);
      }
      hall(0,.104,.659,.298,.456,false);
      s.box(0,.147,.264,.258,.294,.043,0x5a281e);
      s.box(0,.116,.294,.111,.232,.024,0x33261c);
      s.roof(0,.316,.239,.463,.24,.107,0xd89b36,shine);
      if(!isJokhang) return;
      for(let i=0;i<12;i++){
        const rim=a=>[.084*Math.sin(a),.581+.084*Math.cos(a),.194];
        s.rod(rim(i*TAU/12),rim((i+1)*TAU/12),.011,gold,5);
        s.rod([0,.581,.194],rim(i*TAU/12),.005,shine,5);
      }
      s.cyl(0,.49,.194,.016,.012,.074,gold,6);
      for(let f of [-1,1]) {
        s.orb(f*.208,.496,.194,.078,.038,.037,gold,8);
        s.rod([f*.167,.5,.194],[f*.135,.576,.194],.021,gold,6);
        s.orb(f*.131,.586,.194,.033,.024,.024,shine,7);
        s.rod([f*.142,.595,.194],[f*.169,.665,.194],.006,gold,5,.003);
      }
    }

    function stupa() {
      var i, r;
      s.box(0, 0.04, 0, 0.42, 0.08, 0.42, 0xe8e2d4);
      s.box(0, 0.10, 0, 0.36, 0.06, 0.36, 0xf2eee4);
      s.box(0, 0.16, 0, 0.30, 0.06, 0.30, 0xe8e2d4);
      s.cyl(0, 0.24, 0, 0.16, 0.18, 0.10, 0xf4f0e6, n(16, 10));
      s.orb(0, 0.40, 0, 0.20, 0.16, 0.20, 0xf6f2ea, n(14, 8));
      s.cyl(0, 0.40, 0, 0.12, 0.16, 0.10, 0xf4f0e6, n(14, 8));
      s.box(0, 0.56, 0, 0.12, 0.08, 0.12, 0xe8e0d0);
      s.cyl(0, 0.62, 0, 0.05, 0.05, 0.04, 0xd4b45a, n(10, 6));
      for (i = 0; i < 13; i++) {
        r = 0.048 - i * 0.0024;
        s.cyl(0, 0.66 + i * 0.022, 0, r, r * 0.92, 0.016, i % 2 ? 0xd4b45a : 0xe0c060, n(10, 6));
      }
      s.cyl(0, 0.98, 0, 0.04, 0.04, 0.02, 0xd4b45a, n(10, 6));
      s.orb(0, 1.02, 0, 0.028, 0.018, 0.028, 0xe8c878, n(8, 5));
      s.cyl(0, 1.08, 0, 0.012, 0.004, 0.08, 0xd4b45a, n(7, 5));
    }

    function tulou() {
      const count=n(32,16), tiles=0x413e3b, timber=0x7c452c;
      function pt(i,r,y) { const a=(i-.5)*TAU/count;return [r*Math.sin(a),y,r*Math.cos(a)]; }
      function ring(i,r,y,rr,yy,col) {
        s.quad(pt(i,r,y),pt(i+1,r,y),pt(i+1,rr,yy),pt(i,rr,yy),col);
      }
      s.cyl(0,.013,0,.475,.475,.026,0xd7b47e,count);
      for(let i=0;i<count;i++) {
        let a=i*TAU/count;
        ring(i,.482,.008,.476,.073,0x8d7456);
        ring(i,.476,.073,.454,.445,i%2?0xd8a36b:0xd6a169);
        ring(i,.354,.445,.354,.024,timber);
        ring(i,.496,.442,.415,.514,tiles);
        ring(i,.415,.514,.307,.428,0x59534b);
        ring(i,.496,.433,.496,.442,0x231f1e);
        ring(i,.307,.428,.307,.412,0x302321);
        if (H) {
          s.rod(pt(i,.494,.445),pt(i,.415,.519),.004,0x857c71,4);
          s.rod(pt(i,.415,.519),pt(i,.307,.431),.004,0x797165,4);
        }
        s.at(0,0,0,1,a,()=>{
          if(i%2===0 || !H) {
            for(let j=0;j<2;j++) s.box(0,.266+j*.102,.464-.006*j,.031,.046,.018,0x432c20);
          }
          if(H||i%2===0) s.box(0,.22,.305,.014,.41,.014,0x673420);
        });
        for(let level=1;level<=3;level++){
          const y=level*.10+.012;
          ring(i,.364,y,.294,y,0xb27847);
          ring(i,.294,y,.294,y-.012,0x5c321c);
          if(H) ring(i,.299,y+.036,.299,y+.026,0xc48448);
        }
      }
      s.box(0,.071,0,.224,.122,.153,0xe6b574);
      s.roof(0,.133,0,.254,.204,.059,tiles,0x816c5e);
      s.box(0,.103,.473,.138,.194,.025,0xb67437);
      s.box(0,.096,.489,.097,.176,.013,0x42291e);
      s.roof(0,.195,.464,.194,.089,.039,tiles,0x955934);
      for(let sign of [-1,1]) s.orb(sign*.084,.146,.491,.023,.028,.023,0xe44423,8);
    }

    function squaretu() {
      var i;
      s.box(0, 0.03, 0, 0.86, 0.06, 0.70, 0x8a7358);
      s.box(0, 0.28, 0.30, 0.82, 0.44, 0.10, 0xc4a878);
      s.box(0, 0.28, -0.30, 0.82, 0.44, 0.10, 0xb89868);
      s.box(-0.36, 0.28, 0, 0.10, 0.44, 0.52, 0xbea070);
      s.box(0.36, 0.28, 0, 0.10, 0.44, 0.52, 0xbea070);
      s.box(0, 0.20, 0.20, 0.62, 0.28, 0.06, 0x6a4630);
      s.box(0, 0.20, -0.20, 0.62, 0.28, 0.06, 0x6a4630);
      s.box(-0.26, 0.20, 0, 0.06, 0.28, 0.36, 0x5a3a28);
      s.box(0.26, 0.20, 0, 0.06, 0.28, 0.36, 0x5a3a28);
      s.roof(0, 0.50, 0.30, 0.88, 0.16, 0.10, 0x4a4038, 0x6a5a48);
      s.roof(0, 0.50, -0.30, 0.88, 0.16, 0.10, 0x4a4038, 0x6a5a48);
      s.box(-0.36, 0.54, 0, 0.16, 0.08, 0.62, 0x4a4038);
      s.box(0.36, 0.54, 0, 0.16, 0.08, 0.62, 0x4a4038);
      s.box(0, 0.04, 0, 0.42, 0.04, 0.32, 0xc8b898);
      s.box(0, 0.12, 0.30, 0.12, 0.16, 0.04, 0x3a2418);
      if (H) {
        for (i = 0; i < 6; i++) {
          s.box(-0.28 + i * 0.11, 0.32, 0.36, 0.04, 0.08, 0.02, 0x2a2420);
        }
      }
    }

    function dali() {
      densePagoda(0, -0.02, n(16, 12), 0.16, 0xf2eee4, 0xe8e0d0);
      densePagoda(-0.28, 0.10, n(10, 8), 0.12, 0xf0ece2, 0xe4dcc8);
      densePagoda(0.28, 0.10, n(10, 8), 0.12, 0xf0ece2, 0xe4dcc8);
    }

    // The three riverside towers have different roof profiles, galleries
    // and foundations. Level heights include the hidden storey under the eaves.
    function galleryLevel(w,d,y,h,balustrade,verm) {
      const screen=0x552a22, lintel=0x214c4a;
      s.box(0,y+.012,0,w,.028,d,balustrade);
      s.box(0,y+h*.48,0,w*.70,h*.96,d*.70,verm);
      for (let face=0;face<4;face++) {
        const a=face*PI/2, width=face%2?d:w, depth=face%2?w:d;
        s.at(0,y,0,1,a,()=>{
          const spans=width>.68?6:4;
          const z=depth*.43;
          s.box(0,h-.015,z,width*.94,.024,.034,lintel);
          s.box(0,.056,depth*.488,width,.009,.013,balustrade);
          for (let i=0;i<=spans;i++) {
            const x=width*.87*(i/spans-.5);
            s.cyl(x,h*.49,z,.012,.010,h,verm,n(7,4));
            if(H) {
              s.box(x,h-.028,z,.033,.023,.042,0xd19546);
              s.box(x,.036,depth*.488,.012,.06,.012,balustrade);
              if(i<spans) {
                const p=width*.68*((i+.5)/spans-.5);
                s.box(p,h*.48,depth*.354,width*.52/spans,h*.60,.011,screen);
                s.box(p,h*.53,depth*.364,.004,h*.54,.007,0xd28842);
              }
            }
          }
          if(face===0||face===2) {
            s.box(0,h-.025,z+.022,width*.22,.057,.012,0x5a241a);
            s.box(0,h-.025,z+.03,width*.17,.009,.005,0xf9cc65);
          }
        });
      }
    }

    function flyingEave(w,d,y,h,tiles,ridge,helmet) {
      const halfX=w*.5, halfZ=d*.5, hip=helmet ? .27*w:Math.max(.04,(w-d*.83)*.48);
      const steps=n(10,6), slopes=n(5,3);
      function point(face,f,t) {
        const g=2*f-1;
        const xx=halfX*(1-t)+hip*t;
        const zz=halfZ*(1-t);
        const upturn=Math.pow(Math.abs(g),4)*.055*(1-t)*(1-t);
        const arc=helmet? Math.sin(Math.pow(t,.92)*PI/2) : .20*t+.80*t*t;
        const height=y+upturn+h*arc;
        return face%2 ? [(face===1?1:-1)*xx,height,g*zz] : [g*xx,height,(face===0?1:-1)*zz];
      }
      for(let face=0;face<4;face++) {
        for(let j=0;j<steps;j++) {
          const a=j/steps,b=(j+1)/steps;
          const p=point(face,a,0),q=point(face,b,0);
          s.quad(p,q,[q[0],q[1]-.02,q[2]],[p[0],p[1]-.02,p[2]],ridge);
          s.tri(p,q,[0,y-.02,0],0x703824);
          for(let k=0;k<slopes;k++) {
            let u=k/slopes,v=(k+1)/slopes;
            const r=point(face,a,u),t=point(face,a,v);
            s.quad(r,point(face,b,u),point(face,b,v),t,tiles);
            if(j===0||H&&face%2===0) s.rod(r,t,j===0 ? .010:.0023,ridge,4);
          }
        }
      }
      s.rod([-hip-.016,y+h,0],[hip+.016,y+h,0],.017,ridge,6);
      for(let sign of [-1,1]) {
        if(helmet) s.rod([sign*hip,y+h,0],[sign*(hip+.045),y+h+.052,0],.016,ridge,6);
        for(let z of [-1,1]) s.rod([sign*halfX,y+.053,z*halfZ],[sign*(halfX+.024),y+.087,z*(halfZ+.019)],.012,ridge,5,.004);
      }
    }

    function yellowtower() {
      const base=0xffedcf;
      s.box(0,.04,0,.90,.08,.83,base);
      for(let i=0;i<5;i++) {
        const y=.08+.251*i,w=.909-.086*i;
        galleryLevel(w,w*.89,y,.183,base,0x993627);
        flyingEave(w*1.094,w*.993,y+.18,i===4 ? .168:.093,0xe69a1d,0xffcd56,false);
        if(i===4) {
          s.cyl(0,1.486,0,.038,.006,.146,0x544a36,8);
          s.orb(0,1.461,0,.044,.034,.044,0xd49d41,8);
        }
      }
      for(let i=0;i<4;i++)s.box(0,.012+i*.02,.536-i*.035,.35,.024,.037,base);
    }

    function teng() {
      const base=0xf2e1c1, tile=0x256662, cap=0x5faf99;
      s.box(0,.106,0,1.19,.212,.61,base);
      s.box(0,.22,0,1.23,.035,.65,0xcba983);
      s.box(0,.10,.31,.12,.193,.019,0x624132);
      for (let f of [-1,1]) {
        for(let j=0;j<8;j++) s.box(f*(.52-j*.047),.015+j*.028,.407,.049,.031,.16,base);
        s.rod([f*.555,.054,.491],[f*.16,.3,.491],.014,base,6);
        s.at(f*.607,.235,0,.41,0,()=>{
          galleryLevel(.62,.53,0,.29,0xa8422b,0xb23420);
          flyingEave(.8,.69,.28,.23,tile,cap,false);
        });
      }
      for(let i=0;i<3;i++){
        const w=.87-i*.114,y=.234+.306*i;
        galleryLevel(w,w*.612,y,.187,0xb7472a,0xa73324);
        flyingEave(w*1.16,w*.81,y+.177,.10,tile,cap,false);
        s.box(0,y+.269,0,w*.70,.095,w*.48,0x8e2e22);
        flyingEave(w,w*.684,y+.258,i===2 ? .161:.086,tile,cap,false);
      }
    }

    function yueyang() {
      s.box(0,.056,0,1.05,.112,.80,0xc4b39b);
      for(let i=0;i<3;i++) {
        const w=.93-i*.103,y=.11+.252*i;
        galleryLevel(w,w*.807,y,.183,0x9d3d2d,0x9b3020);
        flyingEave(w*1.18,w*.99,y+.178,i===2 ? .287:.105,0xc67b23,0xf8ba50,i===2);
      }
      for(let i=0;i<4;i++)s.box(0,.014+i*.027,.52-i*.04,.43,.03,.044,0xd8c7ac);
    }

    function xian() {
      brickPagoda(0, 0, 7, 0.28, 0.12, 0xa87858, 0x8a6048, 0.90);
    }

    function pagodaforest() {
      brickPagoda(-0.28, 0.10, 5, 0.12, 0.08, 0x8a7060, 0x6a5848, 0.88);
      brickPagoda(-0.08, -0.08, 7, 0.13, 0.09, 0x9a7a64, 0x7a6050, 0.90);
      brickPagoda(0.16, 0.06, 4, 0.11, 0.08, 0x8a6858, 0x6a5040, 0.86);
      brickPagoda(0.34, -0.10, 6, 0.10, 0.07, 0x927260, 0x705848, 0.88);
      s.cyl(-0.40, 0.16, -0.12, 0.05, 0.04, 0.22, 0x8a7060, n(8, 5));
      s.orb(-0.40, 0.30, -0.12, 0.06, 0.05, 0.06, 0x9a7a64, n(8, 5));
      s.cyl(-0.40, 0.38, -0.12, 0.02, 0.008, 0.08, 0xc4a45a, n(6, 4));
      s.box(0.02, 0.14, 0.22, 0.08, 0.22, 0.08, 0x8a7060);
      s.box(0.02, 0.28, 0.22, 0.12, 0.04, 0.12, 0x6a5848);
      s.cyl(0.02, 0.36, 0.22, 0.03, 0.01, 0.08, 0xc4a45a, n(6, 4));
    }

    function shikumen() {
      s.box(0, 0.04, 0, 0.70, 0.08, 0.36, 0x8a8070);
      s.box(-0.16, 0.32, 0, 0.32, 0.52, 0.28, 0xa84838);
      s.box(0.18, 0.32, 0, 0.30, 0.52, 0.28, 0x9a4034);
      s.box(-0.16, 0.60, 0, 0.34, 0.06, 0.30, 0x6a5348);
      s.box(0.18, 0.60, 0, 0.32, 0.06, 0.30, 0x6a5348);
      s.box(-0.16, 0.22, 0.15, 0.16, 0.28, 0.04, 0xd8d0c4);
      s.box(-0.25, 0.22, 0.16, 0.04, 0.28, 0.04, 0xd8d0c4);
      s.box(-0.07, 0.22, 0.16, 0.04, 0.28, 0.04, 0xd8d0c4);
      archZ(-0.16, 0.36, 0.16, 0.09, 0.018, 0xd8d0c4);
      s.box(-0.16, 0.20, 0.17, 0.10, 0.22, 0.02, 0x2a2018);
      s.box(-0.28, 0.40, 0.15, 0.06, 0.10, 0.02, 0x2a3d42);
      s.box(-0.04, 0.40, 0.15, 0.06, 0.10, 0.02, 0x2a3d42);
      s.box(0.18, 0.28, 0.15, 0.08, 0.16, 0.02, 0x2a2018);
      s.box(0.18, 0.44, 0.15, 0.08, 0.10, 0.02, 0x2a3d42);
      s.box(-0.16, 0.66, 0, 0.20, 0.06, 0.16, 0x5a4338);
    }

    function ruins() {
      s.box(0, 0.04, 0, 0.70, 0.08, 0.36, 0xc8c0b0);
      s.box(-0.22, 0.28, 0, 0.10, 0.44, 0.10, 0xd8d0c0);
      s.box(0.22, 0.28, 0, 0.10, 0.44, 0.10, 0xd0c8b8);
      s.box(-0.22, 0.52, 0, 0.14, 0.06, 0.14, 0xe0d8c8);
      s.box(0.22, 0.50, 0, 0.14, 0.05, 0.14, 0xd8d0c0);
      archZ(0, 0.50, 0.02, 0.22, 0.028, 0xd8d0c0);
      s.box(0, 0.74, 0.02, 0.10, 0.06, 0.08, 0xe0d8c8);
      s.box(-0.40, 0.18, 0.08, 0.08, 0.28, 0.08, 0xc8c0b0);
      s.box(0.40, 0.14, -0.06, 0.08, 0.20, 0.08, 0xc0b8a8);
      s.box(-0.40, 0.34, 0.08, 0.10, 0.04, 0.10, 0xd0c8b8);
      s.rock(0.08, 0.08, 0.16, 0.08, 0.06, 0.06, 0xb8b0a0);
      s.rock(-0.10, 0.08, 0.18, 0.06, 0.05, 0.05, 0xc0b8a8);
      s.box(0, 0.10, 0.16, 0.36, 0.06, 0.10, 0xb8c8c4);
      if (H) {
        s.box(-0.22, 0.36, 0.06, 0.08, 0.04, 0.02, 0xe8e0d0);
        s.box(0.22, 0.36, 0.06, 0.08, 0.04, 0.02, 0xe8e0d0);
      }
    }

    function terracotta() {
      const earth=0x9b6846;
      s.box(0,.039,-.105,1.22,.081,.76,earth);
      for(let i=-3;i<=3;i++){
        s.box(.194*i,.146,-.224,.054,.169,.55,0xbf8b61);
        if(i===3) continue;
        for(let j=0;j<(H?4:2);j++) {
          const x=(i+.5)*.194, z=-.421+j*(H ? .133:.27);
          s.box(x,.173,z,.090,.202,.061,0x816350);
          s.box(x,.237,z,.135,.057,.063,0x624e41);
          s.orb(x,.305,z,.044,.049,.041,0xb68b68,n(6,5));
          s.orb(x+.009,.353,z-.016,.02,.024,.019,0x594334,5);
        }
      }
      s.box(0,.066,.207,1.11,.127,.32,0xd1a877);
      for(let i=-1;i<=1;i++){
        const col=i===0?0x876044:i<0?0x866d57:0x866b5b,skin=i<0?0xc2946e:i?0xb59673:0xc29b77;
        s.at(i*.35,.122,i===0 ? .296:.187,i===0?1.15:1,-i*.16,()=>{
          const hair=0x4b382c;
          for(let d of [-1,1]){
            s.box(d*.057,.039,.022,.083,.063,.141,hair);
            s.cyl(d*.055,.163,0,.031,.044,.211,col,7);
          }
          s.cyl(0,.281,0,.138,.09,.197,col,10,.70);
          s.box(0,.449,0,.209,.194,.144,0x594638);
          s.box(0,.374,0,.238,.036,.163,hair);
          if(H) {
            for(let k=-2;k<=2;k++) for(let j=0;j<4;j++)
              s.box(k*.041,.398+j*.038,.078,.038,.034,.017,(j+k)%2?0x806958:0x947560);
            s.box(0,.372,.089,.045,.038,.012,0xc79c5e);
          }
          s.cyl(0,.561,0,.054,.046,.082,skin,8);
          s.orb(0,.649,0,.085,.103,.081,skin,n(12,8));
          s.orb(0,.717,-.012,.087,.049,.081,hair,n(10,6));
          if(i===0) {
            s.box(0,.758,0,.145,.058,.121,hair);
            for(let d of [-1,1]) s.box(d*.064,.79,-.016,.087,.055,.098,hair,0,d*.43);
            s.orb(0,.539,.047,.041,.057,.032,hair,8);
          } else s.orb(i<0?-.045:0,.767,-.023,.037,.044,.042,hair,8);
          for(let d of [-1,1]) {
            s.orb(d*.032,.653,.074,.011,.006,.007,hair,6);
            s.rod([d*.014,.669,.075],[d*.053,.675,.063],.006,hair,5);
            s.rod([d*.003,.599,.077],[d*.036,.59,.066],.008,hair,5);
            const a=[d*.106,.517,0],b=[d*.115,.396,.033],c=[i===0?d*.024:d*.11,.454,.138];
            limb(a,b,.047,col);limb(b,c,.04,col);
            s.orb(c[0],c[1],c[2],.036,.033,.029,skin,7);
          }
          s.orb(0,.633,.076,.013,.025,.014,skin,7);
          if(i) {
            s.cyl(i*.115,.455,.15,.009,.008,.90,0x5c3926,5);
            s.cyl(i*.115,.953,.15,.028,0,.117,0x6a7166,5);
          }
        });
      }
    }

    function ding() {
      var bronze = 0x6a7a58;
      var bronze2 = 0x5a6a4c;
      var dark = 0x3a4a38;
      s.box(0, 0.28, 0, 0.42, 0.28, 0.32, bronze);
      s.box(0, 0.42, 0, 0.46, 0.04, 0.36, bronze2);
      s.box(0, 0.16, 0, 0.38, 0.04, 0.28, bronze2);
      s.box(-0.16, 0.08, 0.10, 0.06, 0.16, 0.06, bronze2);
      s.box(0.16, 0.08, 0.10, 0.06, 0.16, 0.06, bronze2);
      s.box(-0.16, 0.08, -0.10, 0.06, 0.16, 0.06, bronze2);
      s.box(0.16, 0.08, -0.10, 0.06, 0.16, 0.06, bronze2);
      s.box(-0.24, 0.40, 0, 0.06, 0.14, 0.08, bronze);
      s.box(0.24, 0.40, 0, 0.06, 0.14, 0.08, bronze);
      s.box(-0.24, 0.48, 0, 0.08, 0.04, 0.10, bronze2);
      s.box(0.24, 0.48, 0, 0.08, 0.04, 0.10, bronze2);
      if (H) {
        s.box(0, 0.30, 0.17, 0.22, 0.12, 0.02, dark);
        s.orb(-0.06, 0.32, 0.18, 0.03, 0.03, 0.01, 0x8a9a70, 6);
        s.orb(0.06, 0.32, 0.18, 0.03, 0.03, 0.01, 0x8a9a70, 6);
        s.box(0, 0.26, 0.18, 0.08, 0.04, 0.015, 0x8a9a70);
      }
    }

    function oracle() {
      s.slab([
        [-0.22, -0.16], [0.18, -0.20], [0.26, -0.04], [0.20, 0.18],
        [-0.08, 0.22], [-0.26, 0.08], [-0.24, -0.06]
      ], 0.05, 0.04, 0xd8c8a0);
      s.slab([
        [-0.16, -0.10], [0.12, -0.14], [0.18, -0.02], [0.14, 0.12],
        [-0.06, 0.16], [-0.18, 0.06]
      ], 0.056, 0.006, 0xc8b890);
      s.rod([-0.10, 0.06, -0.04], [0.08, 0.06, 0.02], 0.006, 0x5a4030, n(5, 4));
      s.rod([0.02, 0.06, -0.10], [-0.04, 0.06, 0.10], 0.005, 0x4a3424, n(5, 4));
      s.rod([-0.12, 0.06, 0.06], [0.10, 0.06, 0.08], 0.005, 0x5a4030, n(5, 4));
      s.box(-0.06, 0.06, -0.08, 0.04, 0.008, 0.012, 0x3a2818);
      s.box(0.08, 0.06, 0.04, 0.03, 0.008, 0.018, 0x3a2818);
      s.box(-0.02, 0.06, 0.10, 0.05, 0.008, 0.010, 0x3a2818);
      if (H) {
        s.rod([0.06, 0.06, -0.06], [0.12, 0.06, 0.00], 0.004, 0x4a3424, 4);
        s.box(0.04, 0.06, -0.02, 0.02, 0.008, 0.03, 0x3a2818);
        s.box(-0.10, 0.06, 0.00, 0.018, 0.008, 0.028, 0x3a2818);
      }
    }

    function pyramid() {
      var i, w, y;
      w = 0.62;
      y = 0.03;
      for (i = 0; i < 7; i++) {
        s.box(0, y + 0.05, 0, w, 0.10, w, i % 2 ? 0x8a8478 : 0x7a7468);
        y += 0.10;
        w *= 0.82;
      }
      s.box(0, y + 0.03, 0, w * 1.05, 0.06, w * 1.05, 0x6a6458);
    }

    function mound() {
      s.orb(0, 0.22, 0, 0.42, 0.22, 0.34, 0x8a7a52, n(14, 8));
      s.orb(0, 0.34, 0, 0.28, 0.16, 0.22, 0x9a8a5c, n(12, 7));
      s.cyl(0, 0.04, 0, 0.46, 0.42, 0.06, 0x7a6a48, n(16, 10), 0.78);
      s.box(0, 0.08, 0.28, 0.16, 0.08, 0.10, 0x8a8478);
    }

    function walled() {
      var i;
      s.box(0, 0.16, 0.34, 0.88, 0.28, 0.10, 0xb8a888);
      s.box(0, 0.16, -0.34, 0.88, 0.28, 0.10, 0xb0a080);
      s.box(-0.40, 0.16, 0, 0.10, 0.28, 0.60, 0xb4a484);
      s.box(0.40, 0.16, 0, 0.10, 0.28, 0.60, 0xb4a484);
      for (i = 0; i < n(9, 6); i++) {
        s.box(-0.36 + i * 0.09, 0.34, 0.34, 0.05, 0.08, 0.08, 0xa89878);
        s.box(-0.36 + i * 0.09, 0.34, -0.34, 0.05, 0.08, 0.08, 0xa09070);
      }
      s.box(0, 0.18, 0.34, 0.16, 0.20, 0.08, 0x3a2a20);
      s.box(0, 0.42, 0.34, 0.28, 0.20, 0.18, 0x8a3030);
      s.roof(0, 0.52, 0.34, 0.36, 0.26, 0.12, 0x4a4038, 0xc4a45a);
      s.box(-0.40, 0.36, 0.30, 0.16, 0.16, 0.16, 0x8a3030);
      s.box(0.40, 0.36, 0.30, 0.16, 0.16, 0.16, 0x8a3030);
      s.roof(-0.40, 0.44, 0.30, 0.20, 0.20, 0.08, 0x4a4038, 0xc4a45a);
      s.roof(0.40, 0.44, 0.30, 0.20, 0.20, 0.08, 0x4a4038, 0xc4a45a);
    }

    function pingyao(){
      for(let d of [-1,1]) {
        s.box(0,.089,d*.439,1.235,.178,.084,0x837565);
        s.box(d*.586,.09,0,.086,.18,.89,0x897967);
        for(let i=0;i<17;i++)s.box(-.594+i*.074,.19,d*.457,.045,.038,.040,0xb9a587);
        for(let i=0;i<3;i++) {
          s.building(d*.389,.012,-.248+.204*i,.229,.186,.144,'white',0x434740);
        }
        for(let j of [-1,1]) s.building(d*.576,.17,j*.407,.134,.163,.113,'wood',0x42443e);
      }
      s.box(0,.098,.46,.235,.192,.101,0x958370);
      s.box(0,.076,.514,.105,.152,.017,0x463327);
      s.building(0,.187,.425,.267,.157,.142,'wood',0x4d5142);
      s.at(0,0,-.076,.67,0,()=>{
        for(let i=0;i<3;i++) {
          const w=.775-i*.116, y=i*.375;
          galleryLevel(w,w*.82,y,.278,0x75442b,0x962d20);
          flyingEave(w*1.16,w*.99,y+.269,i===2 ? .248:.137,0xc89939,0x81914e,false);
        }
      });
    }

    function mausoleum() {
      var i;
      s.box(0, 0.04, 0.22, 0.28, 0.06, 0.50, 0xd8d0c4);
      for (i = 0; i < n(10, 7); i++) {
        s.box(0, 0.04 + i * 0.028, 0.28 - i * 0.04, 0.26, 0.028, 0.06, i % 2 ? 0xe8e2d6 : 0xd8d0c4);
      }
      s.box(0, 0.36, -0.10, 0.42, 0.22, 0.28, 0xf2eee6);
      s.box(0, 0.48, -0.10, 0.46, 0.04, 0.32, 0xe8e2d6);
      s.roof(0, 0.50, -0.10, 0.52, 0.38, 0.14, 0x2f5a8a, 0x4a7aaa);
      s.box(0, 0.34, 0.05, 0.12, 0.16, 0.04, 0x3a4a58);
      s.tree(-0.28, 0, 0.18, 0.42, 'pine', 0x2f6a45);
      s.tree(0.28, 0, 0.18, 0.42, 'pine', 0x2a5a3c);
      s.tree(-0.32, 0, 0.02, 0.38, 'pine', 0x2f6a45);
      s.tree(0.32, 0, 0.02, 0.38, 'pine', 0x2a5a3c);
      s.tree(-0.30, 0, -0.16, 0.34, 'pine', 0x2f6a45);
      s.tree(0.30, 0, -0.16, 0.34, 'pine', 0x2a5a3c);
    }

    function drum() {
      var i, y, w;
      y = 0.04;
      w = 0.36;
      s.box(0, 0.03, 0, 0.40, 0.06, 0.40, 0x6a4630);
      for (i = 0; i < n(7, 5); i++) {
        s.box(0, y + 0.06, 0, w * 0.72, 0.12, w * 0.72, 0x6a4630);
        s.roof(0, y + 0.12, 0, w, w, 0.08, 0x4a4038, 0x6a5a48);
        y += 0.14;
        w *= 0.86;
      }
      s.cyl(0, y + 0.06, 0, 0.02, 0.008, 0.10, 0xc4a45a, n(7, 5));
      s.orb(0, y + 0.14, 0, 0.03, 0.04, 0.03, 0x8a6844, n(7, 5));
    }

    function windbridge() {
      var i, x;
      s.box(0, 0.10, 0, 1.05, 0.06, 0.16, 0x6a4630);
      s.box(0, 0.16, 0, 1.02, 0.04, 0.14, 0x8a6844);
      for (i = 0; i < 6; i++) {
        x = -0.42 + i * 0.17;
        s.box(x, 0.06, 0, 0.04, 0.12, 0.04, 0x5a3a28);
      }
      for (i = 0; i < 5; i++) {
        x = -0.40 + i * 0.20;
        s.box(x, 0.28, 0, 0.16, 0.18, 0.16, 0x6a4630);
        s.roof(x, 0.37, 0, 0.22, 0.22, 0.10, 0x4a4038, 0x6a5a48);
        s.roof(x, 0.46, 0, 0.16, 0.16, 0.08, 0x4a4038, 0x6a5a48);
      }
      s.box(0, 0.22, 0.08, 1.00, 0.03, 0.02, 0x5a3a28);
      s.box(0, 0.22, -0.08, 1.00, 0.03, 0.02, 0x5a3a28);
    }

    function bust() {
      var stone = 0xc8c0b4;
      var stone2 = 0xb8b0a4;
      s.box(0, 0.06, 0, 0.36, 0.12, 0.24, 0xa8a090);
      s.cyl(0, 0.18, 0, 0.12, 0.14, 0.12, stone2, n(12, 8));
      s.orb(0, 0.28, 0.02, 0.16, 0.10, 0.10, stone, n(12, 8));
      s.orb(0, 0.48, 0.02, 0.16, 0.18, 0.14, stone, n(14, 8));
      s.orb(0, 0.62, -0.02, 0.15, 0.08, 0.12, 0x3a342c, n(10, 6));
      s.orb(-0.10, 0.58, -0.02, 0.08, 0.08, 0.08, 0x3a342c, n(8, 5));
      s.orb(0.10, 0.58, -0.02, 0.08, 0.08, 0.08, 0x3a342c, n(8, 5));
      s.orb(0, 0.66, 0.02, 0.12, 0.06, 0.10, 0x3a342c, n(9, 6));
      s.orb(-0.05, 0.50, 0.13, 0.022, 0.012, 0.010, 0x2a2420, n(6, 4));
      s.orb(0.05, 0.50, 0.13, 0.022, 0.012, 0.010, 0x2a2420, n(6, 4));
      s.orb(0, 0.46, 0.15, 0.018, 0.024, 0.016, stone, n(6, 4));
      s.box(0, 0.41, 0.14, 0.05, 0.012, 0.012, 0x6a5a50);
      s.orb(-0.15, 0.48, 0.02, 0.03, 0.05, 0.02, stone, n(7, 5));
      s.orb(0.15, 0.48, 0.02, 0.03, 0.05, 0.02, stone, n(7, 5));
      if (H) {
        s.rod([-0.08, 0.53, 0.13], [-0.03, 0.525, 0.14], 0.005, 0x3a342c, 4);
        s.rod([0.03, 0.525, 0.14], [0.08, 0.53, 0.13], 0.005, 0x3a342c, 4);
      }
    }

    function diaolou() {
      s.box(0, 0.04, 0, 0.36, 0.08, 0.32, 0x8a8070);
      s.box(0, 0.42, 0, 0.28, 0.72, 0.24, 0xb8a888);
      s.box(0, 0.80, 0, 0.32, 0.08, 0.28, 0xa09078);
      s.box(0, 0.90, 0, 0.26, 0.12, 0.22, 0xc8b898);
      s.roof(0, 0.96, 0, 0.34, 0.30, 0.10, 0x6a5348, 0xd9cbb6);
      s.box(-0.16, 0.78, 0.12, 0.08, 0.16, 0.08, 0xb0a080);
      s.box(0.16, 0.78, 0.12, 0.08, 0.16, 0.08, 0xb0a080);
      s.box(-0.16, 0.78, -0.12, 0.08, 0.16, 0.08, 0xa89878);
      s.box(0.16, 0.78, -0.12, 0.08, 0.16, 0.08, 0xa89878);
      s.box(0, 0.22, 0.13, 0.08, 0.14, 0.02, 0x3a3028);
      s.box(-0.07, 0.42, 0.13, 0.05, 0.08, 0.02, 0x2a3d42);
      s.box(0.07, 0.42, 0.13, 0.05, 0.08, 0.02, 0x2a3d42);
      s.box(-0.07, 0.58, 0.13, 0.05, 0.08, 0.02, 0x2a3d42);
      s.box(0.07, 0.58, 0.13, 0.05, 0.08, 0.02, 0x2a3d42);
      s.box(0, 0.88, 0.12, 0.08, 0.06, 0.02, 0x2a3d42);
    }

    function sunhome() {
      var i;
      s.box(0, 0.04, 0, 0.72, 0.08, 0.40, 0x8a7060);
      s.box(0, 0.22, 0, 0.64, 0.28, 0.32, 0xa84838);
      s.box(0, 0.46, 0, 0.64, 0.22, 0.32, 0x9a4034);
      s.roof(0, 0.57, 0, 0.72, 0.40, 0.12, 0x6a5348, 0xd9cbb6);
      for (i = 0; i < 5; i++) {
        s.cyl(-0.24 + i * 0.12, 0.18, 0.17, 0.018, 0.016, 0.22, 0xc8b8a0, n(8, 5));
      }
      for (i = 0; i < 4; i++) {
        archZ(-0.18 + i * 0.12, 0.28, 0.17, 0.06, 0.012, 0xa84838);
      }
      s.box(0, 0.16, 0.18, 0.10, 0.18, 0.03, 0x3a2418);
      s.box(-0.20, 0.46, 0.17, 0.08, 0.10, 0.02, 0x2a3d42);
      s.box(0, 0.46, 0.17, 0.08, 0.10, 0.02, 0x2a3d42);
      s.box(0.20, 0.46, 0.17, 0.08, 0.10, 0.02, 0x2a3d42);
      s.box(0, 0.68, 0, 0.16, 0.08, 0.12, 0x8a4030);
    }

    function eiffel() {
      var iron = 0x6a5a48;
      var iron2 = 0x5a4a3c;
      s.rod([-0.28, 0.02, 0.18], [-0.08, 0.42, 0.06], 0.018, iron, n(6, 4), 0.012);
      s.rod([0.28, 0.02, 0.18], [0.08, 0.42, 0.06], 0.018, iron, n(6, 4), 0.012);
      s.rod([-0.28, 0.02, -0.18], [-0.08, 0.42, -0.06], 0.018, iron, n(6, 4), 0.012);
      s.rod([0.28, 0.02, -0.18], [0.08, 0.42, -0.06], 0.018, iron, n(6, 4), 0.012);
      s.box(0, 0.42, 0, 0.28, 0.03, 0.20, iron2);
      s.rod([-0.08, 0.42, 0.06], [-0.04, 0.78, 0.03], 0.012, iron, n(6, 4), 0.008);
      s.rod([0.08, 0.42, 0.06], [0.04, 0.78, 0.03], 0.012, iron, n(6, 4), 0.008);
      s.rod([-0.08, 0.42, -0.06], [-0.04, 0.78, -0.03], 0.012, iron, n(6, 4), 0.008);
      s.rod([0.08, 0.42, -0.06], [0.04, 0.78, -0.03], 0.012, iron, n(6, 4), 0.008);
      s.box(0, 0.78, 0, 0.16, 0.025, 0.12, iron2);
      s.rod([-0.04, 0.78, 0.03], [0, 1.12, 0], 0.010, iron, n(5, 4), 0.005);
      s.rod([0.04, 0.78, 0.03], [0, 1.12, 0], 0.010, iron, n(5, 4), 0.005);
      s.rod([-0.04, 0.78, -0.03], [0, 1.12, 0], 0.010, iron, n(5, 4), 0.005);
      s.rod([0.04, 0.78, -0.03], [0, 1.12, 0], 0.010, iron, n(5, 4), 0.005);
      s.cyl(0, 1.16, 0, 0.012, 0.004, 0.10, iron, n(6, 4));
      if (H) {
        s.rod([-0.22, 0.16, 0.14], [0.22, 0.16, 0.14], 0.008, iron2, 4);
        s.rod([-0.18, 0.28, 0.10], [0.18, 0.28, 0.10], 0.007, iron2, 4);
        s.rod([-0.20, 0.10, 0.12], [0.10, 0.36, 0.06], 0.006, iron, 4);
        s.rod([0.20, 0.10, 0.12], [-0.10, 0.36, 0.06], 0.006, iron, 4);
        s.rod([-0.06, 0.52, 0.04], [0.06, 0.66, 0.04], 0.005, iron2, 4);
        s.rod([0.06, 0.52, 0.04], [-0.06, 0.66, 0.04], 0.005, iron2, 4);
      }
      s.box(0, 0.22, 0, 0.22, 0.02, 0.16, iron2);
    }

    function famensi() {
      s.box(0, 0.04, 0, 0.36, 0.08, 0.22, 0xc8b898);
      s.box(-0.08, 0.42, 0, 0.10, 0.68, 0.12, 0xc4a45a, 0, 0.18);
      s.box(0.08, 0.42, 0, 0.10, 0.68, 0.12, 0xd4b45a, 0, -0.18);
      s.box(-0.06, 0.78, 0.01, 0.08, 0.22, 0.10, 0xd4b45a, 0, 0.32);
      s.box(0.06, 0.78, 0.01, 0.08, 0.22, 0.10, 0xe0c060, 0, -0.32);
      s.orb(0, 0.92, 0.02, 0.05, 0.08, 0.04, 0xe8c878, n(8, 5));
      s.box(0, 0.18, 0.07, 0.10, 0.16, 0.03, 0x8a3030);
      if (H) {
        s.box(-0.08, 0.50, 0.07, 0.06, 0.10, 0.02, 0xa88840);
        s.box(0.08, 0.50, 0.07, 0.06, 0.10, 0.02, 0xa88840);
      }
    }

    function grottoes() {
      var i, j, x, y;
      s.rock(0, 0, -0.08, 0.48, 1.05, 0.28, 0x8a7a62);
      s.rock(-0.22, 0.10, -0.04, 0.22, 0.70, 0.16, 0x7a6a54);
      s.rock(0.24, 0.08, -0.06, 0.20, 0.78, 0.16, 0x82725a);
      s.box(0, 0.50, 0.06, 0.70, 0.90, 0.10, 0x8a7860);
      for (j = 0; j < n(6, 4); j++) {
        y = 0.18 + j * 0.14;
        for (i = 0; i < n(5, 4); i++) {
          x = -0.24 + i * 0.12 + (j % 2) * 0.04;
          s.orb(x, y, 0.12, 0.035, 0.045, 0.02, 0x3a3028, n(7, 5));
        }
        s.box(0, y - 0.06, 0.16, 0.62, 0.018, 0.04, 0x6a4630);
        if (j % 2 === 0) {
          s.rod([-0.28, y - 0.06, 0.16], [0.10, y + 0.08, 0.16], 0.008, 0x5a3a28, n(4, 3));
        } else {
          s.rod([0.28, y - 0.06, 0.16], [-0.10, y + 0.08, 0.16], 0.008, 0x5a3a28, n(4, 3));
        }
      }
    }

    function dazu() {
      var i;
      s.box(0, 0.28, -0.12, 0.86, 0.52, 0.16, 0x8a6a58);
      s.rock(-0.36, 0, -0.10, 0.16, 0.50, 0.12, 0x7a5a4c);
      s.rock(0.38, 0, -0.10, 0.16, 0.48, 0.12, 0x7a5a4c);
      if (H) {
        for (i = 0; i < 6; i++) {
          s.orb(-0.28 + i * 0.11, 0.42, -0.02, 0.06, 0.04, 0.02, i % 2 ? 0xb43a32 : 0xc45040, 6);
        }
      } else {
        s.box(0, 0.42, -0.02, 0.60, 0.10, 0.03, 0xb43a32);
      }
      s.orb(-0.08, 0.16, 0.06, 0.28, 0.10, 0.12, 0xc4a888, n(12, 8));
      s.orb(0.22, 0.18, 0.08, 0.16, 0.09, 0.10, 0xc8ac8c, n(10, 6));
      s.orb(-0.28, 0.16, 0.08, 0.08, 0.07, 0.08, 0xc4a888, n(10, 6));
      buddhaFace(-0.34, 0.22, 0.10, 0.85, 0xc8ac8c, 0x5a4030, { eye: 0x3a2a20, lip: 0x8a5a48 });
      s.orb(-0.10, 0.14, 0.16, 0.10, 0.05, 0.06, 0xb89878, n(8, 5));
      s.orb(0.10, 0.14, 0.16, 0.08, 0.04, 0.05, 0xb89878, n(8, 5));
      standingBuddha({
        x: 0.34,
        z: 0.16,
        sc: 0.42,
        skin: 0xc4a888,
        robe: 0xb89878,
        robe2: 0xa88868,
        hair: 0x4a3a30,
        petal: 0xc4a888,
        core: 0xb89878,
        gesture: 'down'
      });
      standingBuddha({
        x: -0.02,
        z: 0.22,
        sc: 0.36,
        skin: 0xc4a888,
        robe: 0xb89878,
        robe2: 0xa88868,
        hair: 0x4a3a30,
        petal: 0xc4a888,
        core: 0xb89878,
        gesture: 'down'
      });
    }

    function towergate() {
      var i;
      s.box(0, 0.16, 0, 0.96, 0.28, 0.16, 0xc4a060);
      s.box(-0.40, 0.16, 0.10, 0.16, 0.28, 0.16, 0xbe9a58);
      s.box(0.40, 0.16, 0.10, 0.16, 0.28, 0.16, 0xbe9a58);
      for (i = 0; i < n(10, 7); i++) {
        s.box(-0.42 + i * 0.09, 0.34, 0.02, 0.05, 0.08, 0.12, 0xb89050);
      }
      s.box(0, 0.16, 0.09, 0.16, 0.18, 0.06, 0x3a2a20);
      s.box(0, 0.46, 0.02, 0.32, 0.28, 0.22, 0x8a6844);
      s.box(0, 0.62, 0.02, 0.28, 0.08, 0.20, 0x7a5a38);
      s.roof(0, 0.66, 0.02, 0.42, 0.32, 0.12, 0x6a5348, 0x8a6844);
      s.roof(0, 0.78, 0.02, 0.30, 0.24, 0.10, 0x6a5348, 0x8a6844);
      s.box(-0.08, 0.50, 0.14, 0.06, 0.08, 0.02, 0x2a2420);
      s.box(0.08, 0.50, 0.14, 0.06, 0.08, 0.02, 0x2a2420);
      s.box(-0.40, 0.40, 0.10, 0.18, 0.16, 0.16, 0x8a6844);
      s.roof(-0.40, 0.48, 0.10, 0.22, 0.20, 0.08, 0x6a5348, 0x8a6844);
      s.box(0.40, 0.40, 0.10, 0.18, 0.16, 0.16, 0x8a6844);
      s.roof(0.40, 0.48, 0.10, 0.22, 0.20, 0.08, 0x6a5348, 0x8a6844);
    }

    return {
      grotto: grotto,
      longmen: longmen,
      leshan: leshan,
      standing: standing,
      zhongyuan, longkou, dizang, putuo,
      bigbuddha: bigbuddha,
      guanyin: guanyin,
      seatwhite: seatwhite,
      oldmaster: oldmaster,
      tao: tao,
      potala: potala,
      jokhang: jokhang,
      stupa: stupa,
      tulou: tulou,
      squaretu: squaretu,
      dali: dali,
      yellowtower: yellowtower,
      teng: teng,
      yueyang: yueyang,
      xian: xian,
      pagodaforest: pagodaforest,
      shikumen: shikumen,
      ruins: ruins,
      terracotta: terracotta,
      ding: ding,
      oracle: oracle,
      pyramid: pyramid,
      mound: mound,
      walled: walled,
      pingyao: pingyao,
      mausoleum: mausoleum,
      drum: drum,
      windbridge: windbridge,
      bust: bust,
      diaolou: diaolou,
      sunhome: sunhome,
      eiffel: eiffel,
      famensi: famensi,
      grottoes: grottoes,
      dazu: dazu,
      towergate: towergate
    };
  };
})(typeof window !== 'undefined' ? window : this);

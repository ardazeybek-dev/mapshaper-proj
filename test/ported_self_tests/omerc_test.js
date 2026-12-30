var assert = require('assert'),
    api = require('../../'),
    helpers = require('../helpers');

describe('omerc.js', function () {

  var fwd_in = [
    [ 2, 1],
    [ 2,-1],
    [-2, 1],
    [-2,-1]
  ];

  var inv_in = [
    [ 200, 100],
    [ 200,-100],
    [-200, 100],
    [-200,-100]
  ];

  describe('Oblique Mercator', function () {

    var e_fwd_expect = [
    [ 222650.796885261341,  110642.229314983808],
    [ 222650.796885261341, -110642.229314983808],
    [-222650.796885261545,  110642.229314983808],
    [-222650.796885261545, -110642.229314983808]
    ];

    var e_inv_expect = [
    [ 0.00179663056816996357,  0.000904369474808157338],
    [ 0.00179663056816996357, -0.000904369474820879583],
    [-0.0017966305681604536,   0.000904369474808157338],
    [-0.0017966305681604536,  -0.000904369474820879583]
    ];

    var eargs = "+proj=omerc   +ellps=GRS80  +lat_1=0.5 +lat_2=2";

    helpers.fwd_test(eargs, fwd_in, e_fwd_expect);
    helpers.inv_test(eargs, inv_in, e_inv_expect);
  })

  describe('azimuth of 90 degrees', function () {
    // Swiss LV95 (EPSG:2056) as defined in .prj files; expected values are from PROJ
    var swiss = '+proj=omerc +lat_0=46.9524055555556 +lonc=7.43958333333333 +alpha=90 ' +
      '+x_0=2600000 +y_0=1200000 +ellps=bessel';
    var geo = [[7.43958333333333, 46.9524055555556], [8.54, 47.37]];
    var xy = [[2600000, 1200000], [2683103.162020, 1247004.056877]];

    helpers.fwd_test(swiss, geo, xy, 1e-4);
    helpers.inv_test(swiss, xy, geo, 1e-9);

    // the center is projected to the false origin at any latitude
    for (var lat = -80; lat <= 80; lat += 10) {
      helpers.fwd_test('+proj=omerc +ellps=GRS80 +lonc=20 +alpha=90 +lat_0=' + lat,
        [[20, lat]], [[0, 0]], 1e-4);
    }
  })

});

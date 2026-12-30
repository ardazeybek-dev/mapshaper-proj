var assert = require('assert'),
    api = require('../../'),
    helpers = require('../helpers');

describe('ocea.js', function () {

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

  var s_fwd_expect = [
    [19994423.837934087962,  223322.760576727800],
    [20217962.128015257418,  223322.760576729401],
    [19994423.837934091687, -223322.760576726549],
    [20217962.128015264869, -223322.760576724948]
  ];

  var s_inv_expect = [
    [ 179.999104753445,  0.001790493110],
    [-179.999104753445,  0.001790493110],
    [ 179.999104753445, -0.001790493110],
    [-179.999104753445, -0.001790493110]
  ];

  var sargs = "+proj=ocea   +a=6400000    +lat_1=0.5 +lat_2=2";

  helpers.fwd_test(sargs, fwd_in, s_fwd_expect);
  helpers.inv_test(sargs, inv_in, s_inv_expect);

  // one point and an azimuth: the point is on the central line (y = 0);
  // expected values are from PROJ
  var alpha_args = "+proj=ocea +R=6371000 +lat_0=40 +lonc=20 +alpha=30";
  var geo = [[20, 40], [60, 50], [-30, -20]];
  var xy = [
    [15111911.732011, 0],
    [12123629.819697, 1418594.550119],
    [23480368.780397, -1900308.107974]
  ];
  helpers.fwd_test(alpha_args, geo, xy, 1e-5);
  helpers.inv_test(alpha_args, xy, geo, 1e-9);
});

var assert = require('assert'),
    api = require('../');

// Returns the method name and the numeric parameters of a WKT2 definition
function getConversion(proj4) {
  var wkt = api.internal.wkt2_from_proj4(proj4);
  var params = {};
  wkt.replace(/PARAMETER\["([^"]+)",([^,\]]+)/g, function(s, name, val) {
    params[name] = Number(val);
  });
  return {
    method: /METHOD\["([^"]+)"/.exec(wkt)[1],
    params: params
  };
}

// The parameter names are the ones that PROJ expects for each method
describe('wkt2_make.js', function () {

  it('polar stereographic with a standard parallel (EPSG:3031)', function() {
    var o = getConversion('+proj=stere +lat_0=-90 +lat_ts=-71 +datum=WGS84');
    assert.equal(o.method, 'Polar Stereographic (variant B)');
    assert.equal(o.params['Latitude of standard parallel'], -71);
  });

  it('polar stereographic with a scale factor (EPSG:32661)', function() {
    var o = getConversion('+proj=stere +lat_0=90 +lat_ts=90 +k=0.994 +x_0=2000000 +y_0=2000000 +datum=WGS84');
    assert.equal(o.method, 'Polar Stereographic (variant A)');
    assert.equal(o.params['Latitude of natural origin'], 90);
    assert.equal(o.params['Scale factor at natural origin'], 0.994);
  });

  it('UPS uses the pole of its hemisphere', function() {
    assert.equal(getConversion('+proj=ups +datum=WGS84').params['Latitude of natural origin'], 90);
    assert.equal(getConversion('+proj=ups +south +datum=WGS84').params['Latitude of natural origin'], -90);
  });

  it('standard parallel of cylindrical projections and Winkel Tripel', function() {
    var name = 'Latitude of 1st standard parallel';
    assert.equal(getConversion('+proj=cea +lat_ts=30 +datum=WGS84').params[name], 30);
    assert.equal(getConversion('+proj=eqc +lat_ts=30 +datum=WGS84').params[name], 30);
    assert.equal(getConversion('+proj=wintri +lat_1=50.4 +datum=WGS84').params[name], 50.4);
  });

  it('lat_1 of Bonne and Loximuthal is the latitude of natural origin', function() {
    var name = 'Latitude of natural origin';
    assert.equal(getConversion('+proj=bonne +lat_1=45 +datum=WGS84').params[name], 45);
    assert.equal(getConversion('+proj=loxim +lat_1=40 +datum=WGS84').params[name], 40);
  });

  it('definitions are converted back to the same Proj4 string', function() {
    [
      '+proj=stere +lat_0=-90 +lat_ts=-71 +datum=WGS84 +no_defs',
      '+proj=cea +lat_ts=30 +datum=WGS84 +no_defs',
      '+proj=wintri +lat_1=50.4 +datum=WGS84 +no_defs',
      '+proj=bonne +lat_1=45 +datum=WGS84 +no_defs',
      '+proj=loxim +lat_1=40 +datum=WGS84 +no_defs'
    ].forEach(function(proj4) {
      var wkt = api.internal.wkt2_from_proj4(proj4);
      assert.equal(api.internal.wkt2_to_proj4(wkt), proj4);
    });
  });

  it('false easting of UTM is in the units of the projection', function() {
    assert.equal(getConversion('+proj=utm +zone=33 +datum=WGS84 +units=km').params['False easting'], 500);
    var wkt1 = api.internal.wkt_from_proj4('+proj=utm +zone=33 +south +datum=WGS84 +units=km');
    assert(/"false_easting",500\]/.test(wkt1));
    assert(/"false_northing",10000\]/.test(wkt1));
  });
});

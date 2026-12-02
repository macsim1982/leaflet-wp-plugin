const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const mapInitSrc = fs.readFileSync(path.join(root, 'assets/js/map-init.js'), 'utf8');
const shortcodeSrc = fs.readFileSync(path.join(root, 'includes/shortcode.php'), 'utf8');

/**
 * CSS ID selector used by the old renderCategoryFilters path.
 * HTML5 allows ids that start with a digit; querySelector does not.
 */
function cssIdSelector(id) {
	return '#' + id;
}

function isInvalidCssIdSelector(selector) {
	// Matches the CSS ident rule that makes querySelector throw:
	// an unescaped identifier cannot start with a digit or with -digit.
	return /^#(\d|-?\d)/.test(selector);
}

test('shortcode accepts a custom id that WordPress will not force to start with a letter', () => {
	assert.match(shortcodeSrc, /sanitize_html_class\(\$atts\['id'\]\)/);
	assert.match(shortcodeSrc, /\$filters_id = \$map_id \. '-filters'/);
});

test('numeric shortcode ids produce CSS selectors that querySelector rejects', () => {
	for (const mapId of ['1', '5th-avenue', '2024-tour']) {
		const filtersId = mapId + '-filters';
		assert.equal(isInvalidCssIdSelector(cssIdSelector(filtersId)), true);
	}

	assert.equal(isInvalidCssIdSelector(cssIdSelector('leaflet-map-abc-filters')), false);
});

test('map init resolves filters with getElementById and passes the element, not a # selector', () => {
	assert.match(mapInitSrc, /document\.getElementById\(filtersId\)/);
	assert.match(
		mapInitSrc,
		/renderCategoryFilters\(\s*categoryMap,\s*filtersContainer/
	);
	assert.doesNotMatch(mapInitSrc, /'#' \+ filtersId/);
	assert.doesNotMatch(mapInitSrc, /document\.querySelector\(\s*containerSelector\s*\)/);
});

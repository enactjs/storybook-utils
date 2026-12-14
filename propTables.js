/*
 * React 19 ignores `defaultProps` on function components, including `memo()` and `forwardRef()`
 * wrappers, so Enact function components resolve their defaults at render time (`setDefaultProps`)
 * and publish them for tooling as a `defaultPropValues` static instead. Class and `kind()`
 * components still expose `defaultProps`. The helpers below read both, through any `memo()` /
 * `forwardRef()` layers, so the sampler sees the same defaults the component renders with.
 */

const REACT_MEMO_TYPE = Symbol.for('react.memo');
const REACT_FORWARD_REF_TYPE = Symbol.for('react.forward_ref');

// The component followed by every component it wraps through `memo()` or `forwardRef()`, innermost last.
const unwrapComponent = (component) => {
	const layers = [];
	let current = component;

	while (current && (typeof current === 'function' || typeof current === 'object') && !layers.includes(current)) {
		layers.push(current);

		if (current.$$typeof === REACT_MEMO_TYPE) {
			current = current.type;
		} else if (current.$$typeof === REACT_FORWARD_REF_TYPE) {
			current = current.render;
		} else {
			break;
		}
	}

	return layers;
};

// Merges what `read` returns for each wrapper layer of `component`, letting outer layers override inner ones.
const collect = (component, read) => Object.assign({}, ...unwrapComponent(component).reverse().map(read));

/**
 * Returns the default prop values of a component, whether it is a class, a `kind()`, or a function
 * component publishing `defaultPropValues`, and whether or not it is wrapped in `memo()` or
 * `forwardRef()`. A plain metadata object (such as one returned by `mergeComponentMetadata`) works too.
 *
 * @param {Object|Function} component
 * @returns {Object}
 */
const getDefaultProps = (component) => collect(component, layer => ({...layer.defaultProps, ...layer.defaultPropValues}));

/**
 * Returns the propTypes of a component, looking through `memo()` and `forwardRef()` wrappers.
 *
 * @param {Object|Function} component
 * @returns {Object}
 */
const getPropTypes = (component) => collect(component, layer => layer.propTypes);

/**
 * Builds a metadata object for the sampler controls from one or more components. Later components
 * override earlier ones, so pass them from the base (e.g. `ui`) to the most specific (theme) layer.
 *
 * The returned `propTypes` and `defaultProps` are fresh objects that stories may modify freely.
 *
 * @param {String} displayName
 * @param {...(Object|Function)} components
 * @returns {Function}
 */
const mergeComponentMetadata = (displayName, ...components) => {
	const fn = function () {};
	fn.displayName = displayName;
	fn.groupId = displayName;
	fn.propTypes = Object.assign({}, ...components.map(getPropTypes));
	fn.defaultProps = Object.assign({}, ...components.map(getDefaultProps));

	return fn;
};

const removeProps = (component, props) => {
	if (typeof props === 'string') {
		props = props.split(' ');
	}

	props.forEach(prop => {
		if (component.propTypes) delete component.propTypes[prop];
		if (component.defaultProps) delete component.defaultProps[prop];
	});
};

export {getDefaultProps, getPropTypes, mergeComponentMetadata, removeProps};

const getBooleanType = name => {
	return {
		name,
		defaultValue: 'false',
		toolbar: {
			items: ['true', 'false'],
			title: name,
			dynamicTitle: false
		}
	};
};

const getObjectType = (name, defaultValue, obj) => {
	return {
		name,
		defaultValue,
		toolbar: {
			items: Object.keys(obj).map(title => {
				return {
					value: obj[title],
					title
				};
			}),
			title: name,
			dynamicTitle: false
		}
	};
};

// Storybook 11 no longer reads `defaultValue` from `globalTypes`; initial values must be set through `initialGlobals`.
// Splits a map of `getBooleanType`/`getObjectType` results into the `globalTypes` and `initialGlobals` exports.
const getGlobals = types => {
	return Object.keys(types).reduce((acc, key) => {
		const {defaultValue, ...globalType} = types[key];

		acc.globalTypes[key] = globalType;
		if (typeof defaultValue !== 'undefined') {
			acc.initialGlobals[key] = defaultValue;
		}

		return acc;
	}, {globalTypes: {}, initialGlobals: {}});
};

export {getBooleanType, getGlobals, getObjectType};

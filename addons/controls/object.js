import nullify from '../../nullify';
import {getDefaultProps} from '../../propTables';

/*
 * `object` is used for `object` type control, but instead a `config` object is passed in to
 * determine the default value and possibly other future things! Values are automatically
 * nullified if they're blank (empty strings).
 *
 * The config object has a `defaultProps` key which is an object with keys that correlate to the
 * `name` argument.
 *
 * Arguments:
 * * name - control/property name string
 * * storyObj - story object that this control would be attached with
 * * config - config object with at least a `defaultProps` key containing a map of props and their default values
 * * preferredObject - (optional) a sample-specific initially selected value
 */

const object = (name, storyObj, config, preferredObject) => {
	if (typeof config === 'object' || config == null) {
		// config wasn't set, or was omitted, causing the preferredObject to be the last value. Reassignment dipsy-doodle.
		preferredObject = config;
		config = {};
	}

	// If there is no `args` object on the storyObj object
	if (!storyObj.args) {
		storyObj.args = {};
	}

	// If there is no `argTypes` object on the storyObj object
	if (!storyObj.argTypes) {
		storyObj.argTypes = {};
	}

	// If there's no group ID but there is a display name, use that for the group ID
	if (config.displayName && !config.groupId) {
		config.groupId = config.displayName;
	}

	// Defaults come from `defaultProps` or `defaultPropValues`, looking through memo()/forwardRef()
	const defaultProps = getDefaultProps(config);

	storyObj.args[name] = nullify(preferredObject || defaultProps[name]);
	storyObj.argTypes[name] = {
		control: {
			type: 'object'
		},
		table: {
			category: config.groupId
		}
	};
};

export default object;
export {object};

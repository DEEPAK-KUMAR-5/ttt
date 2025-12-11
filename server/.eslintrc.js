module.exports = {
	env: {
		node: true,
		es2021: true,
		jest: true,
	},
	extends: ["eslint:recommended"],
	parserOptions: {
		ecmaVersion: "latest",
		sourceType: "module",
	},
	rules: {
		"no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
		"no-console": "off",
		"prefer-const": "warn",
		"no-var": "error",
		eqeqeq: ["error", "always"],
		curly: ["error", "all"],
		"brace-style": ["error", "1tbs"],
		"comma-dangle": ["error", "only-multiline"],
		quotes: ["error", "double", { avoidEscape: true }],
		semi: ["error", "always"],
		"no-multiple-empty-lines": ["error", { max: 2, maxEOF: 1 }],
		"space-before-function-paren": [
			"error",
			{
				anonymous: "always",
				named: "never",
				asyncArrow: "always",
			},
		],
	},
};

